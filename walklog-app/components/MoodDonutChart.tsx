"use client";

import "@/lib/chartSetup";
import { Doughnut } from "react-chartjs-2";
import type { WalkRecord } from "@/lib/types";
import { MOOD_ORDER, MOOD_HEX_SEG } from "@/lib/moodColors";

export default function MoodDonutChart({ records }: { records: WalkRecord[] }) {
  const total = records.length;
  const counts = MOOD_ORDER.map((mood) => records.filter((r) => r.mood === mood).length);
  const hasData = counts.some((c) => c > 0);

  if (!hasData) {
    return <p className="helper-text">아직 무드 데이터가 없어요.</p>;
  }

  return (
    <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
      <div style={{ width: 120, height: 120, flexShrink: 0, position: "relative" }}>
        <Doughnut
          data={{
            labels: [...MOOD_ORDER],
            datasets: [
              {
                data: counts,
                backgroundColor: MOOD_ORDER.map((m) => MOOD_HEX_SEG[m]),
                borderWidth: 0,
              },
            ],
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            cutout: "57%",
            plugins: {
              legend: { display: false },
              tooltip: { enabled: true },
            },
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: "50%",
              background: "var(--card)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
              fontWeight: 800,
              color: "var(--ink)",
            }}
          >
            {total}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
        {MOOD_ORDER.map((mood, i) => {
          const pct = total ? Math.round((counts[i] / total) * 100) : 0;
          return (
            <div key={mood} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--ink)" }}>
              <div
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  background: MOOD_HEX_SEG[mood],
                  flexShrink: 0,
                }}
              />
              <div style={{ flex: 1 }}>{mood}</div>
              <div style={{ color: "var(--ink-soft)" }}>{pct}%</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
