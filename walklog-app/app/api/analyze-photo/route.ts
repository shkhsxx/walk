import { NextRequest, NextResponse } from "next/server";
import { analyzePhoto } from "@/lib/gemini";

// Next.js Route Handler → Vercel에 배포하면 자동으로 서버리스 함수로 동작한다.
// GEMINI_API_KEY는 이 서버 코드 안에서만 사용되며 클라이언트로 내려가지 않는다.
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { base64Image, mimeType } = body as {
      base64Image?: string;
      mimeType?: string;
    };

    if (!base64Image || !mimeType) {
      return NextResponse.json(
        { error: "base64Image와 mimeType이 필요합니다." },
        { status: 400 }
      );
    }

    const result = await analyzePhoto({ base64Image, mimeType });
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.";
    // eslint-disable-next-line no-console
    console.error("[analyze-photo] failed:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
