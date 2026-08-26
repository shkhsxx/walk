import type { Mood } from "@/lib/types";

// 산책_app 디자인의 프라이머리(모스그린, oklch(45% 0.1 150))를 canvas 등 oklch 미지원
// 컨텍스트에서도 쓸 수 있도록 환산한 값.
export const PRIMARY_HEX = "#236436";

export const MOOD_ORDER: Mood[] = ["평온", "설렘", "그리움", "활기", "쓸쓸함"];

// Claude Design 프로토타입('산책_app')의 무드별 hue 값을 그대로 따른다.
export const MOOD_HUE: Record<Mood, number> = {
  평온: 145,
  설렘: 20,
  그리움: 270,
  활기: 45,
  쓸쓸함: 235,
};

export function moodBg(mood: Mood) {
  return `oklch(93% 0.045 ${MOOD_HUE[mood]})`;
}

export function moodText(mood: Mood) {
  return `oklch(38% 0.09 ${MOOD_HUE[mood]})`;
}

export function moodPin(mood: Mood) {
  return `oklch(58% 0.12 ${MOOD_HUE[mood]})`;
}

export function moodSeg(mood: Mood) {
  return `oklch(62% 0.1 ${MOOD_HUE[mood]})`;
}

// Canvas(Chart.js)·Leaflet 아이콘처럼 oklch() 미지원 컨텍스트를 위한 sRGB 환산값.
export const MOOD_HEX_BG: Record<Mood, string> = {
  평온: "#d6f0d6",
  설렘: "#ffdddb",
  그리움: "#dce7ff",
  활기: "#ffdfd0",
  쓸쓸함: "#cceeff",
};

export const MOOD_HEX_TEXT: Record<Mood, string> = {
  평온: "#1e4e22",
  설렘: "#6a2b2e",
  그리움: "#303e72",
  활기: "#683014",
  쓸쓸함: "#00496b",
};

export const MOOD_HEX_PIN: Record<Mood, string> = {
  평온: "#478d4b",
  설렘: "#b65a5c",
  그리움: "#5f75c1",
  활기: "#b36139",
  쓸쓸함: "#0e84b7",
};

export const MOOD_HEX_SEG: Record<Mood, string> = {
  평온: "#5e9660",
  설렘: "#bb6d6d",
  그리움: "#6f83c3",
  활기: "#b87252",
  쓸쓸함: "#408fba",
};
