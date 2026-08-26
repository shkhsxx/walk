"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { supabase } from "@/lib/supabaseClient";
import { MOODS, type WalkRecord } from "@/lib/types";
import { moodBg, moodSeg, moodText } from "@/lib/moodColors";

// getPublicUrl()이 만드는 URL(`.../object/public/photos/<path>`)에서
// Storage 삭제에 필요한 경로만 뽑아낸다.
function storagePathFromPhotoUrl(photoUrl: string): string | null {
  const marker = "/object/public/photos/";
  const idx = photoUrl.indexOf(marker);
  if (idx === -1) return null;
  return photoUrl.slice(idx + marker.length);
}

export default function FeedPage() {
  const [records, setRecords] = useState<WalkRecord[] | null>(null);
  const [error, setError] = useState("");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [mode, setMode] = useState<"view" | "edit" | "confirmDelete">("view");
  const [draftCaption, setDraftCaption] = useState("");
  const [draftTagsText, setDraftTagsText] = useState("");
  const [draftMood, setDraftMood] = useState<WalkRecord["mood"]>(MOODS[0]);
  const [busy, setBusy] = useState(false);
  const [detailError, setDetailError] = useState("");
  const router = useRouter();

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const { data, error } = await supabase
      .from("walk_records")
      .select("*")
      .order("captured_at", { ascending: false });

    if (error) setError(error.message);
    else setRecords(data as WalkRecord[]);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  const detail = records?.find((r) => r.id === detailId) ?? null;

  function openDetail(r: WalkRecord) {
    setDetailId(r.id);
    setMode("view");
    setDetailError("");
  }

  function closeDetail() {
    setDetailId(null);
    setMode("view");
    setDetailError("");
  }

  function startEdit() {
    if (!detail) return;
    setDraftCaption(detail.caption);
    setDraftTagsText(detail.tags.join(", "));
    setDraftMood(detail.mood);
    setDetailError("");
    setMode("edit");
  }

  async function handleSaveEdit() {
    if (!detail) return;
    setBusy(true);
    setDetailError("");
    const tags = draftTagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const { error: updateError } = await supabase
      .from("walk_records")
      .update({ caption: draftCaption, tags, mood: draftMood })
      .eq("id", detail.id);
    setBusy(false);
    if (updateError) {
      setDetailError(updateError.message);
      return;
    }
    setRecords(
      (prev) =>
        prev?.map((r) =>
          r.id === detail.id ? { ...r, caption: draftCaption, tags, mood: draftMood } : r
        ) ?? null
    );
    setMode("view");
  }

  async function handleDelete() {
    if (!detail) return;
    setBusy(true);
    setDetailError("");
    const { error: deleteError } = await supabase.from("walk_records").delete().eq("id", detail.id);
    if (deleteError) {
      setBusy(false);
      setDetailError(deleteError.message);
      return;
    }
    const path = storagePathFromPhotoUrl(detail.photo_url);
    if (path) {
      await supabase.storage.from("photos").remove([path]);
    }
    setBusy(false);
    setRecords((prev) => prev?.filter((r) => r.id !== detail.id) ?? null);
    closeDetail();
  }

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "54px 20px 12px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: "var(--ink)" }}>산책기록</div>
        <button className="link-btn" onClick={handleLogout}>
          로그아웃
        </button>
      </div>

      {error && (
        <p className="error-text" style={{ padding: "0 20px" }}>
          {error}
        </p>
      )}

      {records === null && (
        <div className="center-screen" style={{ minHeight: "40vh" }}>
          <div className="spinner" />
        </div>
      )}

      {records?.length === 0 && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: "32px 32px 110px", textAlign: "center" }}>
          <FeedEmptyIllustration />
          <div style={{ fontSize: 16, fontWeight: 700, color: "var(--ink)" }}>지금 첫 기록을 남겨보세요</div>
          <div style={{ fontSize: 13, color: "var(--ink-soft)", lineHeight: 1.5, maxWidth: 220 }}>
            산책하다 마주친 장면을 사진 한 장으로 담아보세요
          </div>
          <button
            style={{
              marginTop: 6,
              padding: "12px 22px",
              border: "none",
              borderRadius: 999,
              background: "var(--moss)",
              color: "white",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
            }}
            onClick={() => router.push("/record/new")}
          >
            첫 기록 남기기
          </button>
        </div>
      )}

      {records && records.length > 0 && (
        <div style={{ flex: 1, overflow: "auto", padding: "0 20px 110px", position: "relative" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {records.map((r) => (
              <div
                key={r.id}
                onClick={() => openDetail(r)}
                style={{
                  width: "100%",
                  aspectRatio: "1",
                  borderRadius: 18,
                  overflow: "hidden",
                  boxShadow: "var(--shadow-card)",
                  cursor: "pointer",
                  position: "relative",
                  background: "var(--card-alt)",
                }}
              >
                <Image src={r.photo_url} alt={r.caption} fill sizes="240px" style={{ objectFit: "cover" }} />
                <span
                  style={{
                    position: "absolute",
                    bottom: 8,
                    left: 8,
                    fontSize: 10,
                    fontWeight: 700,
                    padding: "3px 9px",
                    borderRadius: 999,
                    background: moodBg(r.mood),
                    color: moodText(r.mood),
                  }}
                >
                  {r.mood}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {detail && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "var(--card)",
            display: "flex",
            flexDirection: "column",
            maxWidth: 480,
            margin: "0 auto",
            zIndex: 30,
          }}
        >
          <div
            style={{
              padding: "54px 20px 0",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <button className="link-btn" style={{ fontSize: 14 }} onClick={closeDetail}>
              ← 목록으로
            </button>
            {mode === "view" && (
              <div style={{ display: "flex", gap: 14 }}>
                <button className="link-btn" style={{ fontSize: 13 }} onClick={startEdit}>
                  수정
                </button>
                <button
                  className="link-btn"
                  style={{ fontSize: 13, color: "var(--danger)" }}
                  onClick={() => setMode("confirmDelete")}
                >
                  삭제
                </button>
              </div>
            )}
          </div>

          <div style={{ flex: 1, overflow: "auto", padding: "16px 20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ width: "100%", aspectRatio: "1", borderRadius: 18, overflow: "hidden", position: "relative" }}>
              <Image src={detail.photo_url} alt={detail.caption} fill sizes="480px" style={{ objectFit: "cover" }} />
            </div>

            {mode === "confirmDelete" && (
              <div className="card" style={{ textAlign: "center" }}>
                <p style={{ margin: "0 0 14px", fontSize: 14, color: "var(--ink)" }}>
                  이 기록을 삭제할까요? 되돌릴 수 없어요.
                </p>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    className="btn secondary"
                    style={{ flex: 1 }}
                    onClick={() => setMode("view")}
                    disabled={busy}
                  >
                    취소
                  </button>
                  <button
                    className="btn"
                    style={{ flex: 1, background: "var(--danger)" }}
                    onClick={handleDelete}
                    disabled={busy}
                  >
                    {busy ? "삭제 중..." : "삭제하기"}
                  </button>
                </div>
              </div>
            )}

            {mode === "edit" ? (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div className="field-label">AI 캡션</div>
                  <textarea
                    rows={2}
                    className="input"
                    value={draftCaption}
                    onChange={(e) => setDraftCaption(e.target.value)}
                    style={{ resize: "none" }}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div className="field-label">AI 태그</div>
                  <input
                    type="text"
                    className="input"
                    value={draftTagsText}
                    onChange={(e) => setDraftTagsText(e.target.value)}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <div className="field-label">무드 선택</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {MOODS.map((m) => {
                      const selected = draftMood === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setDraftMood(m)}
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

                {detailError && <p className="error-text">{detailError}</p>}

                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    className="btn secondary"
                    style={{ flex: 1 }}
                    onClick={() => setMode("view")}
                    disabled={busy}
                  >
                    취소
                  </button>
                  <button className="btn" style={{ flex: 2 }} onClick={handleSaveEdit} disabled={busy}>
                    {busy ? "저장 중..." : "저장"}
                  </button>
                </div>
              </>
            ) : (
              mode === "view" && (
                <>
                  <div style={{ fontSize: 16, color: "var(--ink)", lineHeight: 1.5 }}>{detail.caption}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        padding: "4px 11px",
                        borderRadius: 999,
                        background: moodBg(detail.mood),
                        color: moodText(detail.mood),
                      }}
                    >
                      {detail.mood}
                    </span>
                    <span style={{ fontSize: 12, color: "var(--ink-soft)" }}>{formatDate(detail.captured_at)}</span>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {detail.tags.map((t) => (
                      <span key={t} className="chip">
                        #{t}
                      </span>
                    ))}
                  </div>
                </>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function FeedEmptyIllustration() {
  return (
    <div style={{ position: "relative", width: 140, height: 140 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "46% 54% 58% 42% / 56% 44% 56% 44%",
          background: "oklch(93% 0.03 150)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 46,
          left: "50%",
          transform: "translateX(-50%)",
          width: 56,
          height: 56,
          borderRadius: "50%",
          background: "var(--card)",
          border: "5px solid var(--moss)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 46,
          left: "50%",
          transform: "translateX(-50%)",
          width: 20,
          height: 20,
          borderRadius: "50%",
          background: "oklch(93% 0.03 150)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 28,
          left: 34,
          width: 22,
          height: 12,
          borderRadius: 4,
          background: "var(--moss)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 14,
          right: 20,
          width: 11,
          height: 11,
          background: "oklch(58% 0.11 20)",
          transform: "rotate(45deg)",
          borderRadius: 2,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 20,
          left: 20,
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: "oklch(70% 0.1 235 / 0.6)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 36,
          left: 10,
          width: 5,
          height: 5,
          borderRadius: "50%",
          background: "oklch(70% 0.1 20 / 0.6)",
        }}
      />
    </div>
  );
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("ko-KR", {
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
