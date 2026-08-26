"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { supabase } from "@/lib/supabaseClient";
import type { WalkRecord } from "@/lib/types";
import { moodBg, moodText } from "@/lib/moodColors";

export default function FeedPage() {
  const [records, setRecords] = useState<WalkRecord[] | null>(null);
  const [error, setError] = useState("");
  const [detailId, setDetailId] = useState<string | null>(null);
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
                onClick={() => setDetailId(r.id)}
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
          <div style={{ padding: "54px 20px 0", flexShrink: 0 }}>
            <button className="link-btn" style={{ fontSize: 14 }} onClick={() => setDetailId(null)}>
              ← 목록으로
            </button>
          </div>
          <div style={{ flex: 1, overflow: "auto", padding: "16px 20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ width: "100%", aspectRatio: "1", borderRadius: 18, overflow: "hidden", position: "relative" }}>
              <Image src={detail.photo_url} alt={detail.caption} fill sizes="480px" style={{ objectFit: "cover" }} />
            </div>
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
