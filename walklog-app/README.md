# 산책기록 (Walklog) — Day-1 MVP

산책 중 마주친 장면을 찍으면 Gemini Vision이 감성 캡션·태그·무드를 자동으로 붙이고,
Supabase에 저장되어 피드/지도/대시보드로 볼 수 있는 PWA입니다.

- **저장소**: <https://github.com/shkhsxx/walk>
- **배포**: <https://walklog-app.vercel.app>

연동은 **Gemini Vision + Supabase** 두 가지만 사용합니다. 지도는 API 키가 필요 없는
Leaflet + OpenStreetMap 데이터(CartoDB의 라벨 없는 단색 톤 타일)를 사용합니다.

> 이 저장소(`walk`) 루트에는 앱 코드가 든 **`walklog-app/`** 폴더와 함께 기획 참고
> 문서(`WALK-APP-PRD.md`, 디자인 목업, PRD 원본)가 같이 들어 있습니다. 아래 명령어는
> 모두 `walklog-app/` 안에서 실행하는 기준입니다.
>
> ```bash
> git clone https://github.com/shkhsxx/walk.git
> cd walk/walklog-app
> ```

## 1. Supabase 설정

1. [supabase.com](https://supabase.com)에서 새 프로젝트를 만듭니다.
2. SQL Editor에서 `supabase/schema.sql` 내용을 그대로 실행합니다.
   - `walk_records` 테이블 생성 + RLS 정책
   - `photos` Storage 버킷(public) 생성 + 정책
3. **Authentication > Providers > Email**에서 Email 로그인이 켜져 있는지 확인합니다. (기본값 ON)
   이메일/비밀번호로 즉시 로그인·회원가입합니다. "Confirm email"이 켜져 있으면(기본값)
   회원가입 시 확인 메일의 링크를 눌러야 로그인할 수 있고, 꺼두면 가입과 동시에 로그인됩니다.
4. **Authentication > URL Configuration**의 Site URL / Redirect URLs에 배포할 도메인
   (로컬 개발 시 `http://localhost:3000`)을 등록합니다.
5. **Project Settings > API**에서 `Project URL`과 `anon public` 키를 복사해둡니다.

## 2. Gemini API 키 발급

1. [Google AI Studio](https://aistudio.google.com/apikey)에서 API 키를 발급받습니다.
2. 이 키는 서버(API Route)에서만 사용되며, 프롬프트를 따로 작성할 필요가 없습니다.
   `lib/gemini.ts`에 캡션·태그·무드 생성 프롬프트가 이미 내장되어 있어서
   **키만 연결하면 바로 동작**합니다.

## 3. 환경 변수

`.env.example`을 복사해 `.env.local`을 만들고 값을 채웁니다.

```bash
cp .env.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
GEMINI_API_KEY=...        # 서버 전용. NEXT_PUBLIC_ 접두사를 붙이지 않도록 주의!
GEMINI_MODEL=gemini-3.7-flash   # 생략 가능 (기본값 사용)
```

`.env.local`은 `.gitignore`에 포함되어 있어 커밋되지 않습니다.

## 4. 로컬 실행

```bash
npm install
npm run dev
```

<http://localhost:3000> 접속 → 스플래시 → 온보딩(최초 1회) → 로그인/회원가입(이메일/비밀번호) →
카메라/갤러리로 사진 등록 → AI 분석 결과 확인 후 저장 → 피드/지도/대시보드에서 확인.

## 5. Vercel 배포

**현재 <https://walklog-app.vercel.app> 에 배포되어 있습니다** (Vercel 프로젝트 `shkhsxx/walklog-app`,
GitHub 저장소는 위 `walk`와 연결되어 있지 않은 CLI 직접 배포 — 로컬에서 `vercel --prod`로 갱신).

같은 코드를 새로 배포하려면:

1. Vercel에서 이 저장소(`walklog-app/` 폴더를 Root Directory로 지정)를 Import 하거나,
   `walklog-app/` 안에서 `vercel --prod`를 직접 실행합니다.
2. Vercel 프로젝트 **Settings > Environment Variables**에 위 4개 환경 변수를 그대로 등록합니다.
   (`GEMINI_API_KEY`는 서버 변수로만, `NEXT_PUBLIC_` 접두사가 붙은 두 값은 Sensitive가 아닌
   일반 값으로 등록해야 합니다 — Vercel이 `NEXT_PUBLIC_` 값은 어차피 브라우저에 노출되므로
   Sensitive 저장을 막습니다.)
3. 배포하면 `app/api/analyze-photo/route.ts`는 자동으로 **Vercel 서버리스 함수**로 동작합니다.
   브라우저는 이 API만 호출하고, Gemini 키는 브라우저로 전혀 노출되지 않습니다.
4. 배포 도메인을 Supabase Authentication URL Configuration에도 추가해야 회원가입 확인 메일의
   리디렉션이 정상 동작합니다.

## 아키텍처 요약

```
[카메라/갤러리] → (클라이언트에서 리사이즈)
                → POST /api/analyze-photo  ── Vercel Serverless Function
                                              └─ Gemini Vision (GEMINI_API_KEY, 서버 전용)
                → 결과(caption/tags/mood) 확인·수정
                → Supabase Storage 업로드 + walk_records 테이블 저장
                → 피드 / 지도(Leaflet) / 대시보드(태그 워드클라우드, 요일별 그래프, 무드 분포)
```

## 오늘 범위에 포함된 기능

스플래시 화면 · 온보딩(2~3장, 최초 접속 시에만) · 카메라 촬영 · 갤러리 업로드 ·
AI 감성 캡션 · AI 태그 + 무드 · GPS 위치 기록 · 산책 기록 피드 · 위치 지도 ·
대시보드(태그 워드클라우드 / 요일별 기록 수 그래프 / 무드 분포 차트) · 로그인 · 저장 · PWA 설치

## 참고

- Gemini 모델/응답 API는 빠르게 바뀌는 영역입니다. `lib/gemini.ts`의 모델명(`GEMINI_MODEL`)이나
  API 호출부는 최신 [Gemini API 문서](https://ai.google.dev/gemini-api/docs)를 참고해 필요시 조정하세요.
- 지도는 우선 Leaflet + OpenStreetMap으로 구현되어 있습니다. 국내 주소 정확도가 중요해지면
  카카오맵/네이버 지도로 `components/MapView.tsx`만 교체하면 됩니다.
