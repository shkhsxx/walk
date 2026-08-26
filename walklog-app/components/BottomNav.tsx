"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/feed", label: "피드", Icon: FeedIcon },
  { href: "/map", label: "지도", Icon: MapIcon },
  { href: "/record/new", label: "기록하기", Icon: RecordIcon },
  { href: "/dashboard", label: "대시보드", Icon: DashboardIcon },
];

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="bottom-nav">
      {ITEMS.map(({ href, label, Icon }) => {
        const active = pathname?.startsWith(href) ?? false;
        const color = active ? "var(--moss)" : "oklch(58% 0.01 90)";
        return (
          <Link key={href} href={href} className={active ? "active" : ""}>
            <Icon color={color} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function FeedIcon({ color }: { color: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 3, width: 20 }}>
      <div style={{ height: 3, borderRadius: 2, background: color }} />
      <div style={{ height: 3, borderRadius: 2, background: color }} />
      <div style={{ height: 3, borderRadius: 2, background: color, width: "65%" }} />
    </div>
  );
}

function MapIcon({ color }: { color: string }) {
  return (
    <div
      style={{
        position: "relative",
        width: 20,
        height: 20,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ width: 18, height: 18, borderRadius: "50%", background: color }} />
      <div
        style={{
          position: "absolute",
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: "var(--card)",
        }}
      />
    </div>
  );
}

function RecordIcon({ color }: { color: string }) {
  return (
    <div style={{ position: "relative", width: 20, height: 20 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 6, background: color }} />
      <div
        style={{
          position: "absolute",
          top: 6,
          left: "50%",
          transform: "translateX(-50%)",
          width: 9,
          height: 9,
          borderRadius: "50%",
          background: "var(--card)",
        }}
      />
    </div>
  );
}

function DashboardIcon({ color }: { color: string }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 18 }}>
      <div style={{ width: 4, height: 8, borderRadius: 1, background: color }} />
      <div style={{ width: 4, height: 16, borderRadius: 1, background: color }} />
      <div style={{ width: 4, height: 12, borderRadius: 1, background: color }} />
    </div>
  );
}
