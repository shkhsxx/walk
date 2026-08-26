import { GoogleGenAI } from "@google/genai";
import { MOODS, type AnalyzePhotoResult } from "./types";

/**
 * Gemini Vision 연동 — 서버(Route Handler / Vercel Serverless Function)에서만 호출된다.
 *
 * 설계 의도:
 * - 사용자가 프롬프트를 직접 작성하거나 관리할 필요가 없다. 프롬프트는 아래에 고정되어 있고,
 *   .env(GEMINI_API_KEY)만 연결하면 캡션·태그·무드 생성이 자동으로 동작한다.
 * - API 키는 이 파일(서버 전용 모듈)에서만 읽는다. "use client" 컴포넌트나 브라우저 번들에는
 *   절대 포함되지 않으며, app/api/analyze-photo/route.ts 를 통해서만 실행된다.
 */

const DEFAULT_MODEL = "gemini-3.7-flash";

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY가 설정되지 않았습니다. .env.local(로컬) 또는 Vercel 프로젝트 환경 변수에 추가하세요."
    );
  }
  return new GoogleGenAI({ apiKey });
}

// 감성 캡션 + 태그 + 무드를 하나의 JSON으로 받기 위한 응답 스키마.
// mood는 대시보드에서 비율로 집계해야 하므로 자유 텍스트가 아닌 고정된 카테고리로 강제한다.
const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    caption: {
      type: "string",
      description:
        "사진 속 장면을 보고 떠오르는 한국어 감성 캡션 한 문장. 설명이 아니라 짧은 감상이어야 한다.",
    },
    tags: {
      type: "array",
      items: { type: "string" },
      minItems: 3,
      maxItems: 6,
      description: "사진과 관련된 한국어 키워드 태그 3~6개 (해시태그 기호 없이).",
    },
    mood: {
      type: "string",
      enum: [...MOODS],
      description: "사진 전체 분위기를 가장 잘 나타내는 무드 하나.",
    },
  },
  required: ["caption", "tags", "mood"],
};

const SYSTEM_PROMPT = `당신은 '산책기록' 앱의 AI 어시스턴트입니다.
사용자가 산책 중 마주친 장면을 촬영하면, 그 사진 한 장을 보고
1) 감성적인 한국어 캡션 한 문장
2) 사진과 관련된 태그 3~6개
3) 아래 다섯 가지 중 사진 분위기에 가장 잘 맞는 무드 하나
   (평온, 설렘, 그리움, 활기, 쓸쓸함)
을 생성합니다. 캡션은 사진을 설명하는 문장이 아니라, 그 순간의 감정을 담은 짧고
담백한 문장이어야 합니다. 반드시 지정된 JSON 스키마 형식으로만 응답하세요.`;

export async function analyzePhoto(params: {
  base64Image: string;
  mimeType: string;
}): Promise<AnalyzePhotoResult> {
  const client = getClient();
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;

  // NOTE: Gemini의 Node/TS SDK(@google/genai)는 최근에도 계속 API 표면이 바뀌고 있는 영역이라,
  // 이 저장소를 npm install한 뒤 아래 호출부에서 타입 에러가 나면(예: response_format이 아니라
  // responseFormat, mime_type이 아니라 mimeType 등 camelCase로 바뀌었을 수 있음) 설치된 패키지의
  // 타입 정의(자동완성)를 기준으로 필드명만 맞춰주면 된다. 호출 로직/입력 구조 자체는 그대로 두면 됨.
  // 최신 사용법: https://ai.google.dev/gemini-api/docs/interactions
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const interaction = await (client as any).interactions.create({
    model,
    input: [
      { type: "text", text: SYSTEM_PROMPT },
      {
        type: "image",
        data: params.base64Image,
        mime_type: params.mimeType,
      },
    ],
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: RESPONSE_SCHEMA,
    },
  });

  const raw: string | undefined = interaction.output_text;
  if (!raw) {
    throw new Error("Gemini 응답이 비어 있습니다.");
  }

  let parsed: AnalyzePhotoResult;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Gemini 응답을 JSON으로 해석하지 못했습니다.");
  }

  if (!parsed.caption || !Array.isArray(parsed.tags) || !MOODS.includes(parsed.mood)) {
    throw new Error("Gemini 응답이 예상한 형식과 다릅니다.");
  }

  return parsed;
}
