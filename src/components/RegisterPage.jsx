import React, { useMemo, useState } from "react";

const isValidEmail = (email) => {
  const v = String(email || "").trim();
  return v.includes("@") && v.includes(".");
};

export const RegisterPage = ({ onLogin, onRegisterSuccess }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmError, setConfirmError] = useState("");

  const [success, setSuccess] = useState(false);

  const canSubmit = useMemo(() => {
    return Boolean(name.trim() && email.trim() && password && confirmPassword);
  }, [name, email, password, confirmPassword]);

  const validate = () => {
    const nextNameError = name.trim() ? "" : "Name cannot be empty";
    const nextEmailError = isValidEmail(email) ? "" : "Email must contain @ and .";
    const nextPasswordError =
      password.length >= 6 ? "" : "Password must be at least 6 characters";
    const nextConfirmError =
      confirmPassword === password ? "" : "Confirm Password must match Password";

    setNameError(nextNameError);
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setConfirmError(nextConfirmError);

    return !(nextNameError || nextEmailError || nextPasswordError || nextConfirmError);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const usersRaw = window.localStorage.getItem("subsense_users");
      const users = usersRaw ? JSON.parse(usersRaw) : [];
      const arr = Array.isArray(users) ? users.slice() : [];

      const emailLower = email.trim().toLowerCase();
      const exists = arr.some(
        (u) => String(u?.email || "").toLowerCase() === emailLower
      );
      if (exists) {
        setEmailError("This email is already registered. Please login.");
        return;
      }

      arr.push({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });

      window.localStorage.setItem("subsense_users", JSON.stringify(arr));
      window.localStorage.setItem("subsense_auth", "true");
      window.localStorage.setItem(
        "subsense_user",
        JSON.stringify({ name: name.trim(), email: email.trim(), phone: phone.trim() })
      );
    } catch (err) {
      setEmailError("Something went wrong. Please try again.");
      return;
    }

    setSuccess(true);
    window.setTimeout(() => {
      onRegisterSuccess?.();
    }, 1000);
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

        <form onSubmit={handleRegister} style={{ marginTop: 20 }}>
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
                Full Name
              </div>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (nameError) setNameError("");
                }}
                placeholder="Your name"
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
              {nameError && (
                <div style={{ marginTop: 6, color: "#ef4444", fontSize: 12, fontWeight: 700 }}>
                  {nameError}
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
                Phone Number (optional)
              </div>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 XXXXX XXXXX"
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

            <div>
              <div
                style={{
                  fontSize: 12,
                  color: "#e5e7eb",
                  marginBottom: 6,
                  fontWeight: 600,
                }}
              >
                Confirm Password
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (confirmError) setConfirmError("");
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
                  onClick={() => setShowConfirm((v) => !v)}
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
                  aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                  title={showConfirm ? "Hide confirm password" : "Show confirm password"}
                >
                  👁
                </button>
              </div>
              {confirmError && (
                <div style={{ marginTop: 6, color: "#ef4444", fontSize: 12, fontWeight: 700 }}>
                  {confirmError}
                </div>
              )}
            </div>

            {success && (
              <div
                style={{
                  marginTop: 2,
                  padding: "10px 12px",
                  borderRadius: 12,
                  background: "rgba(16,185,129,0.12)",
                  border: "1px solid rgba(16,185,129,0.28)",
                  color: "#bbf7d0",
                  fontSize: 12,
                  fontWeight: 800,
                }}
              >
                ✅ Account created successfully!
              </div>
            )}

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
              Create Account
            </button>

            <div style={{ marginTop: 2, textAlign: "center", fontSize: 12 }}>
              <span style={{ color: "#9ca3af" }}>Already have an account? </span>
              <span
                style={{
                  color: "#c7d2fe",
                  fontWeight: 800,
                  cursor: "pointer",
                  textDecoration: "underline",
                  textUnderlineOffset: 3,
                }}
                onClick={onLogin}
              >
                Login
              </span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

