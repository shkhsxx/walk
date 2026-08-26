"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SplashScreen from "@/components/SplashScreen";
import OnboardingSlides from "@/components/OnboardingSlides";
import { supabase } from "@/lib/supabaseClient";

const ONBOARDING_KEY = "walklog_onboarded";

type Stage = "splash" | "onboarding" | "redirecting";

export default function HomePage() {
  const [stage, setStage] = useState<Stage>("splash");
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      const onboarded =
        typeof window !== "undefined" && window.localStorage.getItem(ONBOARDING_KEY);
      setStage(onboarded ? "redirecting" : "onboarding");
    }, 1400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (stage !== "redirecting") return;
    redirectByAuth(router);
  }, [stage, router]);

  function finishOnboarding() {
    window.localStorage.setItem(ONBOARDING_KEY, "1");
    setStage("redirecting");
  }

  if (stage === "splash") return <SplashScreen />;
  if (stage === "onboarding") return <OnboardingSlides onFinish={finishOnboarding} />;
  return <SplashScreen />;
}

async function redirectByAuth(router: ReturnType<typeof useRouter>) {
  const { data } = await supabase.auth.getSession();
  if (data.session) {
    router.replace("/feed");
  } else {
    router.replace("/login");
  }
}
