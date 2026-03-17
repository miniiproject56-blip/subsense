import React, { useMemo, useState } from "react";

export const LoginPage = ({ onSignUp, onLoginSuccess }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const canSubmit = useMemo(() => {
    return Boolean(email.trim() && password.trim());
  }, [email, password]);

  const handleLogin = (e) => {
    e.preventDefault();
    const nextEmailError = !email.trim() ? "Please enter email and password" : "";
    const nextPasswordError = !password.trim() ? "Please enter email and password" : "";
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    if (nextEmailError || nextPasswordError) return;

    try {
      const usersRaw = window.localStorage.getItem("subsense_users");
      const users = usersRaw ? JSON.parse(usersRaw) : [];
      const match = Array.isArray(users)
        ? users.find(
            (u) =>
              String(u?.email || "").toLowerCase() === email.trim().toLowerCase() &&
              String(u?.password || "") === password
          )
        : null;

      if (!match) {
        setPasswordError("❌ Invalid email or password. Please register first.");
        return;
      }

      window.localStorage.setItem("subsense_auth", "true");
      window.localStorage.setItem(
        "subsense_user",
        JSON.stringify({
          name: match?.name || "Acer User",
          email: match?.email || email.trim(),
          phone: match?.phone || "",
        })
      );
    } catch (err) {
      setPasswordError("❌ Invalid email or password. Please register first.");
      return;
    }
    onLoginSuccess?.();
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#0f0f1a",
        backgroundImage:
          "radial-gradient(800px 400px at 20% 10%, rgba(99,102,241,0.25), transparent 55%), radial-gradient(700px 380px at 80% 20%, rgba(139,92,246,0.22), transparent 60%), radial-gradient(900px 450px at 50% 90%, rgba(236,72,153,0.10), transparent 60%)",
        padding: 16,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: 380,
          background: "#16162a",
          border: "1px solid #2a2a4a",
          borderRadius: 16,
          padding: "2.5rem",
          boxShadow: "0 22px 40px rgba(0,0,0,0.45)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 14,
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 12px 25px rgba(88,28,135,0.35)",
            }}
          >
            <span style={{ fontSize: 20 }}>📡</span>
          </div>
          <div>
            <div style={{ color: "white", fontWeight: 800, fontSize: 18 }}>
              SubSense
            </div>
            <div style={{ color: "#9ca3af", fontSize: 12, marginTop: 4 }}>
              Subscription radar for your wallet
            </div>
          </div>
        </div>

        <form onSubmit={handleLogin} style={{ marginTop: 20 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <div
                style={{
                  fontSize: 12,
                  color: "#e5e7eb",
                  marginBottom: 6,
                  fontWeight: 600,
                }}
              >
                Email
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError("");
                }}
                placeholder="you@example.com"
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 12,
                  border: "1px solid rgba(148,163,184,0.18)",
                  background: "rgba(2,6,23,0.35)",
                  color: "white",
                  outline: "none",
                  fontSize: 13,
                }}
              />
              {emailError && (
                <div style={{ marginTop: 6, color: "#ef4444", fontSize: 12, fontWeight: 700 }}>
                  {emailError}
                </div>
              )}
            </div>

            <div>
              <div
                style={{
                  fontSize: 12,
                  color: "#e5e7eb",
                  marginBottom: 6,
                  fontWeight: 600,
                }}
              >
                Password
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError("");
                  }}
                  placeholder="••••••••"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: 12,
                    border: "1px solid rgba(148,163,184,0.18)",
                    background: "rgba(2,6,23,0.35)",
                    color: "white",
                    outline: "none",
                    fontSize: 13,
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    border: "1px solid rgba(148,163,184,0.18)",
                    background: "rgba(2,6,23,0.35)",
                    color: "#e5e7eb",
                    cursor: "pointer",
                    fontSize: 14,
                    fontWeight: 800,
                  }}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  👁
                </button>
              </div>
              {passwordError && (
                <div style={{ marginTop: 6, color: "#ef4444", fontSize: 12, fontWeight: 700 }}>
                  {passwordError}
                </div>
              )}
            </div>

            <button
              type="submit"
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 12,
                border: "none",
                cursor: "pointer",
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                color: "white",
                fontWeight: 900,
                fontSize: 13,
                opacity: canSubmit ? 1 : 0.85,
              }}
            >
              Login
            </button>

            <div style={{ marginTop: 2, textAlign: "center", fontSize: 12 }}>
              <span style={{ color: "#9ca3af" }}>
                Don't have an account?{" "}
              </span>
              <span
                style={{
                  color: "#c7d2fe",
                  fontWeight: 800,
                  cursor: "pointer",
                  textDecoration: "underline",
                  textUnderlineOffset: 3,
                }}
                onClick={onSignUp}
              >
                Sign Up
              </span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

