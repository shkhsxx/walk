import type { WalkRecord } from "@/lib/types";

export default function TagWordCloud({ records }: { records: WalkRecord[] }) {
  const counts = new Map<string, number>();
  records.forEach((r) => {
    r.tags.forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1));
  });

  const tags = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);

  if (tags.length === 0) {
    return <p className="helper-text">아직 태그가 쌓이지 않았어요.</p>;
  }

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 10px", alignItems: "center", lineHeight: 1.5, rowGap: 14 }}>
      {tags.map(([text, count], i) => (
        <span
          key={text}
          style={{
            fontSize: Math.min(30, 14 + count * 8),
            fontWeight: count > 1 ? 700 : 500,
            color: `oklch(${Math.max(30, 46 - i * 2)}% 0.08 150)`,
            lineHeight: 1.3,
            display: "inline-block",
          }}
        >
          #{text}
        </span>
      ))}
    </div>
  );
}
