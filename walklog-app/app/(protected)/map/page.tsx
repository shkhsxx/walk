"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { supabase } from "@/lib/supabaseClient";
import type { WalkRecord } from "@/lib/types";

// react-leaflet은 window 객체가 필요하므로 클라이언트 전용으로만 로드한다.
const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div className="center-screen" style={{ minHeight: "60vh" }}>
      <div className="spinner" />
    </div>
  ),
});

export default function MapPage() {
  const [records, setRecords] = useState<WalkRecord[]>([]);
  const router = useRouter();

  useEffect(() => {
    supabase
      .from("walk_records")
      .select("*")
      .order("captured_at", { ascending: false })
      .then(({ data }) => setRecords((data as WalkRecord[]) || []));
  }, []);

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <div
        style={{
          padding: "54px 20px 12px",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="뒤로가기"
          style={{
            border: "none",
            background: "none",
            padding: 4,
            margin: "0 0 0 -4px",
            cursor: "pointer",
            color: "var(--ink)",
            display: "flex",
            alignItems: "center",
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M15 5L8 12L15 19"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <div style={{ fontSize: 20, fontWeight: 700, color: "var(--ink)" }}>지도</div>
      </div>
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <MapView records={records} />
      </div>
    </div>
  );
}
