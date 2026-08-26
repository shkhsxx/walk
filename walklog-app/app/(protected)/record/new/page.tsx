"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { resizeImage, getCurrentPosition } from "@/lib/imageUtils";
import { MOODS, type Mood } from "@/lib/types";
import { moodSeg, moodText } from "@/lib/moodColors";

type Step = "idle" | "processing" | "ready" | "saving" | "error";

const PROCESSING_LABELS = ["위치 확인 중…", "이미지 준비 중…", "AI 분석 중…"];

interface Draft {
  blob: Blob;
  previewUrl: string;
  mimeType: string;
  lat: number;
  lng: number;
  caption: string;
  tags: string[];
  mood: Mood;
}

export default function NewRecordPage() {
  const [step, setStep] = useState<Step>("idle");
  const [processingStep, setProcessingStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [tagsInput, setTagsInput] = useState("");
  const router = useRouter();

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setStep("processing");
    setErrorMsg("");
    try {
      setProcessingStep(0);
      const positionPromise = getCurrentPosition().catch(() => null);

      setProcessingStep(1);
      const { blob, base64, mimeType } = await resizeImage(file);
      const previewUrl = URL.createObjectURL(blob);

      const position = await positionPromise;
      const lat = position?.coords.latitude ?? 0;
      const lng = position?.coords.longitude ?? 0;

      setProcessingStep(2);
      const res = await fetch("/api/analyze-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base64Image: base64, mimeType }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "AI 분석에 실패했어요.");

      setDraft({
        blob,
        previewUrl,
        mimeType,
        lat,
        lng,
        caption: result.caption,
        tags: result.tags,
        mood: result.mood,
      });
      setTagsInput(result.tags.join(", "));
      setStep("ready");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "알 수 없는 오류가 발생했어요.");
      setStep("error");
    }
  }

  async function handleSave() {
    if (!draft) return;
    setStep("saving");
    setErrorMsg("");
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("로그인이 필요해요.");

      const path = `${user.id}/${Date.now()}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from("photos")
        .upload(path, draft.blob, { contentType: draft.mimeType });
      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("photos").getPublicUrl(path);

      const finalTags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const { error: insertError } = await supabase.from("walk_records").insert({
        user_id: user.id,
        photo_url: publicUrl,
        lat: draft.lat,
        lng: draft.lng,
        caption: draft.caption,
        tags: finalTags,
        mood: draft.mood,
        captured_at: new Date().toISOString(),
      });
      if (insertError) throw insertError;

      router.push("/feed");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "저장에 실패했어요.");
      setStep("error");
    }
  }

  function reset() {
    setDraft(null);
    setStep("idle");
    setErrorMsg("");
  }

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "54px 20px 12px", flexShrink: 0 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: "var(--ink)" }}>기록하기</div>
      </div>

      {(step === "idle" || step === "error") && !draft && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, padding: "24px 24px 110px", textAlign: "center" }}>
          <div style={{ fontSize: 14, color: "var(--ink-soft)" }}>이 순간을 사진 한 장으로 남겨보세요</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%" }}>
            <button
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: 18,
                borderRadius: 16,
                border: "1.5px solid var(--line)",
                background: "var(--card)",
                cursor: "pointer",
                textAlign: "left",
              }}
              onClick={() => cameraInputRef.current?.click()}
            >
              <div style={{ position: "relative", width: 44, height: 44, flexShrink: 0 }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: 12, background: "oklch(93% 0.03 150)" }} />
                <div
                  style={{
                    position: "absolute",
                    top: 13,
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    background: "var(--card)",
                    border: "3px solid var(--moss)",
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: "var(--ink)" }}>카메라로 촬영</div>
                <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>즉시 촬영해서 기록하기</div>
              </div>
            </button>
            <button
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: 18,
                borderRadius: 16,
                border: "1.5px solid var(--line)",
                background: "var(--card)",
                cursor: "pointer",
                textAlign: "left",
              }}
              onClick={() => galleryInputRef.current?.click()}
            >
              <div style={{ width: 44, height: 44, borderRadius: 12, background: "oklch(93% 0.045 235)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <div style={{ width: 18, height: 18, background: "oklch(58% 0.12 235)", transform: "rotate(45deg)", borderRadius: 4 }} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: "var(--ink)" }}>갤러리에서 선택</div>
                <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>이미 찍어둔 사진 선택하기</div>
              </div>
            </button>
          </div>

          {errorMsg && <p className="error-text">{errorMsg}</p>}

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </div>
      )}

      {step === "processing" && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22, padding: 24 }}>
          <div className="spinner lg" />
          <div style={{ fontSize: 14, color: "var(--ink)", fontWeight: 600 }}>{PROCESSING_LABELS[processingStep]}</div>
          <div style={{ display: "flex", gap: 6 }}>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: processingStep >= i ? "var(--moss)" : "var(--line-light)",
                }}
              />
            ))}
          </div>
        </div>
      )}

      {draft && (step === "ready" || step === "saving") && (
        <div style={{ flex: 1, padding: "16px 20px 110px", display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ width: "100%", height: 200, borderRadius: 16, overflow: "hidden" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={draft.previewUrl}
              alt="촬영한 사진"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div className="field-label">AI 캡션</div>
            <textarea
              rows={2}
              className="input"
              value={draft.caption}
              onChange={(e) => setDraft({ ...draft, caption: e.target.value })}
              style={{ resize: "none" }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div className="field-label">AI 태그</div>
            <input
              type="text"
              className="input"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="field-label">무드 선택</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {MOODS.map((m) => {
                const selected = draft.mood === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDraft({ ...draft, mood: m })}
                    style={{
                      padding: "8px 14px",
                      borderRadius: 999,
                      border: `1.5px solid ${moodText(m)}`,
                      background: selected ? moodSeg(m) : "transparent",
                      color: selected ? "white" : moodText(m),
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      fontFamily: "inherit",
                    }}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>

          {errorMsg && <p className="error-text">{errorMsg}</p>}

          <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
            <button className="btn secondary" style={{ flex: 1 }} onClick={reset} disabled={step === "saving"}>
              다시 찍기
            </button>
            <button className="btn" style={{ flex: 2 }} onClick={handleSave} disabled={step === "saving"}>
              {step === "saving" ? "저장 중..." : "저장"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
