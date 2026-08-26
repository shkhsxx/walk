"use client";

import { useState } from "react";

const SLIDES = [
  {
    title: "마주친 순간을 사진으로",
    body: "산책 중 마음이 가는 장면을 사진 한 장으로 남겨보세요",
    illustration: <CameraIllustration />,
  },
  {
    title: "AI가 대신 기록해요",
    body: "감성 캡션과 태그, 무드를 AI가 자동으로 붙여드려요",
    illustration: <SparkleIllustration />,
  },
  {
    title: "나만의 동네 지도",
    body: "찍은 장소가 지도 위에 쌓이고, 대시보드에서 패턴을 확인해요",
    illustration: <MapIllustration />,
  },
];

export default function OnboardingSlides({ onFinish }: { onFinish: () => void }) {
  const [index, setIndex] = useState(0);
  const isLast = index === SLIDES.length - 1;
  const slide = SLIDES[index];

  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        padding: "54px 24px 28px",
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button className="link-btn" onClick={onFinish}>
          건너뛰기
        </button>
      </div>

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 22,
          textAlign: "center",
        }}
      >
        {slide.illustration}
        <div style={{ fontSize: 20, fontWeight: 700, color: "var(--ink)" }}>{slide.title}</div>
        <div style={{ fontSize: 14, color: "var(--ink-soft)", lineHeight: 1.5, maxWidth: 260 }}>
          {slide.body}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "center" }}>
        <div style={{ display: "flex", gap: 7 }}>
          {SLIDES.map((_, i) => (
            <div
              key={i}
              style={{
                width: i === index ? 22 : 6,
                height: 6,
                borderRadius: 4,
                background: i === index ? "var(--moss)" : "var(--line-light)",
                transition: "width 0.2s ease",
              }}
            />
          ))}
        </div>
        <button className="btn" onClick={() => (isLast ? onFinish() : setIndex((i) => i + 1))}>
          {isLast ? "시작하기" : "다음"}
        </button>
      </div>
    </div>
  );
}

function CameraIllustration() {
  return (
    <div style={{ position: "relative", width: 104, height: 104 }}>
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
          top: 32,
          left: "50%",
          transform: "translateX(-50%)",
          width: 42,
          height: 42,
          borderRadius: "50%",
          background: "var(--card)",
          border: "4px solid var(--moss)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 32,
          left: "50%",
          transform: "translateX(-50%)",
          width: 16,
          height: 16,
          borderRadius: "50%",
          background: "oklch(93% 0.03 150)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 18,
          left: 24,
          width: 16,
          height: 9,
          borderRadius: 3,
          background: "var(--moss)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 12,
          right: 14,
          width: 9,
          height: 9,
          background: "oklch(58% 0.11 20)",
          transform: "rotate(45deg)",
          borderRadius: 2,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 10,
          left: 16,
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: "oklch(70% 0.06 145 / 0.6)",
        }}
      />
    </div>
  );
}

function SparkleIllustration() {
  return (
    <div
      style={{
        position: "relative",
        width: 104,
        height: 104,
        borderRadius: "54% 46% 44% 56% / 44% 56% 44% 56%",
        background: "oklch(93% 0.045 20)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: 38,
          height: 38,
          background: "oklch(58% 0.11 20)",
          transform: "rotate(45deg)",
          borderRadius: 8,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -3,
            left: -3,
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: "var(--card)",
            border: "2.5px solid oklch(58% 0.11 20)",
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          top: 16,
          right: 16,
          width: 8,
          height: 8,
          background: "var(--moss)",
          transform: "rotate(45deg)",
          borderRadius: 2,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 14,
          left: 18,
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: "oklch(70% 0.1 20 / 0.6)",
        }}
      />
    </div>
  );
}

function MapIllustration() {
  return (
    <div
      style={{
        width: 104,
        height: 104,
        borderRadius: "44% 56% 52% 48% / 58% 42% 58% 42%",
        background: "oklch(93% 0.045 235)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: "50%",
          background: "oklch(58% 0.12 235)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 16,
          height: 16,
          borderRadius: "50%",
          background: "var(--card)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 22,
          left: 26,
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: "oklch(70% 0.09 235 / 0.7)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 16,
          left: 36,
          width: 5,
          height: 5,
          borderRadius: "50%",
          background: "oklch(70% 0.09 235 / 0.5)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 16,
          right: 18,
          width: 8,
          height: 8,
          background: "oklch(58% 0.11 20)",
          transform: "rotate(45deg)",
          borderRadius: 2,
        }}
      />
    </div>
  );
}
