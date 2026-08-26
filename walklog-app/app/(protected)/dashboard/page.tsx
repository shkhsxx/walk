"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { WalkRecord } from "@/lib/types";
import TagWordCloud from "@/components/TagWordCloud";
import DayOfWeekChart from "@/components/DayOfWeekChart";
import MoodDonutChart from "@/components/MoodDonutChart";

export default function DashboardPage() {
  const [records, setRecords] = useState<WalkRecord[] | null>(null);

  useEffect(() => {
    supabase
      .from("walk_records")
      .select("*")
      .then(({ data }) => setRecords((data as WalkRecord[]) || []));
  }, []);

  if (records === null) {
    return (
      <div className="center-screen">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "54px 20px 12px", flexShrink: 0 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: "var(--ink)" }}>대시보드</div>
      </div>

      <div style={{ flex: 1, overflow: "auto", padding: "0 20px 110px", display: "flex", flexDirection: "column", gap: 20 }}>
        <section className="card">
          <h2 style={{ fontSize: 13, fontWeight: 700, color: "var(--ink-soft)", margin: "0 0 10px" }}>
            태그 워드클라우드
          </h2>
          <TagWordCloud records={records} />
        </section>

        <section className="card">
          <h2 style={{ fontSize: 13, fontWeight: 700, color: "var(--ink-soft)", margin: "0 0 14px" }}>
            요일별 기록 수
          </h2>
          <DayOfWeekChart records={records} />
        </section>

        <section className="card">
          <h2 style={{ fontSize: 13, fontWeight: 700, color: "var(--ink-soft)", margin: "0 0 14px" }}>
            무드 분포
          </h2>
          <MoodDonutChart records={records} />
        </section>

        {records.length === 0 && (
          <p className="helper-text" style={{ textAlign: "center" }}>
            기록이 쌓이면 이 화면에 통계가 채워져요.
          </p>
        )}
      </div>
    </div>
  );
}
