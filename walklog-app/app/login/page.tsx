"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

type Mode = "login" | "signup";
type Status = "idle" | "submitting" | "confirm_sent" | "error";

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace("/feed");
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) router.replace("/feed");
    });
    return () => sub.subscription.unsubscribe();
  }, [router]);

  function switchMode(next: Mode) {
    setMode(next);
    setStatus("idle");
    setErrorMsg("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setStatus("error");
        setErrorMsg(error.message);
      }
      // 성공 시 onAuthStateChange가 감지해서 /feed로 이동시킨다.
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo:
          typeof window !== "undefined" ? window.location.origin + "/feed" : undefined,
      },
    });
    if (error) {
      setStatus("error");
      setErrorMsg(error.message);
      return;
    }
    if (data.session) {
      // 이메일 확인이 꺼져 있는 프로젝트라면 가입과 동시에 로그인된다.
      return;
    }
    setStatus("confirm_sent");
  }

  return (
    <div
      className="page"
      style={{ display: "flex", flexDirection: "column", justifyContent: "center", minHeight: "100dvh" }}
    >
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 18,
            background: "var(--moss)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 14px",
          }}
        >
          <span style={{ fontSize: 24, fontWeight: 800, color: "white" }}>산</span>
        </div>
        <h1 style={{ fontSize: 20, fontWeight: 700, margin: "8px 0 4px", color: "var(--ink)" }}>
          {mode === "login" ? "산책기록에 로그인" : "산책기록 시작하기"}
        </h1>
        <p style={{ color: "var(--ink-soft)", fontSize: 14 }}>
          {mode === "login" ? "이메일과 비밀번호로 로그인하세요." : "이메일과 비밀번호로 가입하세요."}
        </p>
      </div>

      {status === "confirm_sent" ? (
        <div className="card" style={{ textAlign: "center" }}>
          <p style={{ margin: 0 }}>
            <strong>{email}</strong> 주소로 확인 메일을 보냈어요.
            <br />
            메일함에서 링크를 눌러 가입을 완료해주세요.
          </p>
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="card">
            <label className="field-label" htmlFor="email">
              이메일
            </label>
            <input
              id="email"
              type="email"
              required
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ marginBottom: 14 }}
            />

            <label className="field-label" htmlFor="password">
              비밀번호
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              className="input"
              placeholder="6자 이상"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {status === "error" && <p className="error-text">{errorMsg}</p>}

            <div style={{ marginTop: 14 }}>
              <button className="btn" type="submit" disabled={status === "submitting"}>
                {status === "submitting"
                  ? mode === "login"
                    ? "로그인 중..."
                    : "가입 중..."
                  : mode === "login"
                    ? "로그인"
                    : "회원가입"}
              </button>
            </div>
          </form>

          <button
            type="button"
            className="link-btn"
            style={{ display: "block", margin: "20px auto 0" }}
            onClick={() => switchMode(mode === "login" ? "signup" : "login")}
          >
            {mode === "login" ? "계정이 없으신가요? 회원가입" : "이미 계정이 있으신가요? 로그인"}
          </button>
        </>
      )}
    </div>
  );
}
