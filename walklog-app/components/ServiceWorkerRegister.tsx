"use client";

import { useEffect } from "react";

// PWA 설치를 위해 서비스 워커를 등록한다. (오프라인 지원은 최소 수준의 캐싱만 제공)
export default function ServiceWorkerRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        // eslint-disable-next-line no-console
        console.warn("[sw] registration failed:", err);
      });
    }
  }, []);

  return null;
}
