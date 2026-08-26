"use client";

import "@/lib/chartSetup";
import { Bar } from "react-chartjs-2";
import type { Plugin } from "chart.js";
import type { WalkRecord } from "@/lib/types";
import { PRIMARY_HEX } from "@/lib/moodColors";

const DAY_LABELS = ["월", "화", "수", "목", "금", "토", "일"];

const valueLabelPlugin: Plugin<"bar"> = {
  id: "valueLabel",
  afterDatasetsDraw(chart) {
    const { ctx } = chart;
    const meta = chart.getDatasetMeta(0);
    const values = chart.data.datasets[0].data as number[];
    ctx.save();
    ctx.fillStyle = "oklch(54% 0.012 90)";
    ctx.font = "11px 'Noto Sans KR', system-ui, sans-serif";
    ctx.textAlign = "center";
    meta.data.forEach((bar, i) => {
      ctx.fillText(String(values[i]), bar.x, bar.y - 8);
    });
    ctx.restore();
  },
};

export default function DayOfWeekChart({ records }: { records: WalkRecord[] }) {
  const counts = new Array(7).fill(0);
  records.forEach((r) => {
    const day = (new Date(r.captured_at).getDay() + 6) % 7; // 0=월 ... 6=일
    counts[day] += 1;
  });

  return (
    <div style={{ height: 110 }}>
      <Bar
        data={{
          labels: DAY_LABELS,
          datasets: [
            {
              data: counts,
              backgroundColor: PRIMARY_HEX,
              borderRadius: { topLeft: 5, topRight: 5, bottomLeft: 2, bottomRight: 2 },
              maxBarThickness: 28,
              minBarLength: 4,
            },
          ],
        }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          layout: { padding: { top: 16 } },
          plugins: { legend: { display: false }, tooltip: { enabled: false } },
          scales: {
            x: {
              grid: { display: false },
              border: { display: false },
              ticks: { color: "oklch(54% 0.012 90)", font: { size: 11 } },
            },
            y: {
              display: false,
              beginAtZero: true,
            },
          },
        }}
        plugins={[valueLabelPlugin]}
      />
    </div>
  );
}
