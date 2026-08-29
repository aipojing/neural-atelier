import { useState } from "react";
import { useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Login() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { isAuthenticated } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // While no account exists the page becomes a one-time claim form instead.
  const setupState = trpc.auth.needsSetup.useQuery();
  const needsSetup = setupState.data?.needsSetup ?? false;

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: () => {
      window.location.href = "/";
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const registerMutation = trpc.auth.register.useMutation({
    // Registering does not issue a session, so sign in with the same
    // credentials to land the operator straight in their new admin account.
    onSuccess: () => {
      loginMutation.mutate({
        username: username.trim(),
        password: password.trim(),
      });
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  if (isAuthenticated) {
    navigate("/");
    return null;
  }

  const pending = loginMutation.isPending || registerMutation.isPending;
  const t = {
    zh: {
      title: "管理员登入",
      setupTitle: "初始化站点",
      username: "用户名",
      password: "密码",
      submit: "登入",
      setupSubmit: "创建管理员",
      submitting: "处理中...",
      setupHint: "本站尚未认领。此处创建的第一个账户即为管理员，创建后注册入口将永久关闭。",
      errUsername: "用户名至少 3 个字符",
      errPassword: "密码至少 6 个字符",
    },
    en: {
      title: "Admin Login",
      setupTitle: "Claim This Site",
      username: "Username",
      password: "Password",
      submit: "Log In",
      setupSubmit: "Create Admin",
      submitting: "Working...",
      setupHint:
        "This site has not been claimed. The first account created here becomes the admin, and registration closes permanently afterwards.",
      errUsername: "Username must be at least 3 characters",
      errPassword: "Password must be at least 6 characters",
    },
  };
  const s = t[language];


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const name = username.trim();
    const secret = password.trim();
    if (!name || !secret) return;

    if (needsSetup) {
      if (name.length < 3) {
        setError(s.errUsername);
        return;
      }
      if (secret.length < 6) {
        setError(s.errPassword);
        return;
      }
      registerMutation.mutate({ username: name, password: secret });
      return;
    }

    loginMutation.mutate({ username: name, password: secret });
  };


  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: "var(--bg-warm-white)" }}
    >
      <div
        className="w-full max-w-sm mx-4"
        style={{
          border: "1px solid var(--border-light)",
          padding: "32px",
        }}
      >
        <h2
          style={{
            fontSize: "14px",
            fontWeight: 400,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            color: "var(--text-charcoal)",
            marginBottom: "24px",
            textAlign: "center",
          }}
        >
          {needsSetup ? s.setupTitle : s.title}
        </h2>

        {needsSetup && (
          <p
            style={{
              fontSize: "11px",
              lineHeight: 1.6,
              color: "var(--text-grey)",
              marginBottom: "20px",
              fontFamily: "'Space Mono', monospace",
            }}
          >
            {s.setupHint}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              style={{
                fontSize: "11px",
                color: "var(--text-grey)",
                display: "block",
                marginBottom: "6px",
              }}
            >
              {s.username}
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              style={{
                width: "100%",
                background: "transparent",
                border: "1px solid var(--border-light)",
                padding: "10px 12px",
                fontSize: "12px",
                color: "var(--text-charcoal)",
                fontFamily: "'Space Mono', monospace",
                outline: "none",
              }}
            />
          </div>

          <div>
            <label
              style={{
                fontSize: "11px",
                color: "var(--text-grey)",
                display: "block",
                marginBottom: "6px",
              }}
            >
              {s.password}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={needsSetup ? "new-password" : "current-password"}
              style={{
                width: "100%",
                background: "transparent",
                border: "1px solid var(--border-light)",
                padding: "10px 12px",
                fontSize: "12px",
                color: "var(--text-charcoal)",
                fontFamily: "'Space Mono', monospace",
                outline: "none",
              }}
            />
          </div>

          {error && (
            <p style={{ fontSize: "11px", color: "#E74C3C" }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={pending}
            style={{
              width: "100%",
              padding: "12px",
              fontSize: "12px",
              fontFamily: "'Space Mono', monospace",
              color: "var(--bg-warm-white)",
              background: "var(--text-charcoal)",
              border: "none",
              cursor: pending ? "wait" : "pointer",
              opacity: pending ? 0.7 : 1,
              letterSpacing: "0.05em",
            }}
          >
            {pending
              ? s.submitting
              : needsSetup
                ? s.setupSubmit
                : s.submit}
          </button>
        </form>
      </div>
    </div>
  );
}
