export default function SplashScreen() {
  return (
    <div
      className="center-screen"
      style={{ background: "var(--moss)", minHeight: "100dvh", gap: 18 }}
    >
      <div
        style={{
          width: 88,
          height: 88,
          borderRadius: 26,
          background: "var(--card)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 14px 30px rgba(0,0,0,0.28)",
        }}
      >
        <span style={{ fontSize: 38, fontWeight: 800, color: "var(--moss)" }}>산</span>
      </div>
      <div style={{ color: "oklch(98% 0.006 90)", fontSize: 22, fontWeight: 700, letterSpacing: 0.3 }}>
        산책기록
      </div>
      <div style={{ color: "oklch(98% 0.006 90 / 0.65)", fontSize: 13 }}>
        오늘의 산책, 한 장으로 남기기
      </div>
      <div style={{ display: "flex", gap: 7, marginTop: 6 }}>
        {[0, 0.15, 0.3].map((delay) => (
          <div
            key={delay}
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "white",
              animation: "wr-pulse 1.2s ease-in-out infinite",
              animationDelay: `${delay}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
