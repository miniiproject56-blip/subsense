import React, { useEffect, useMemo, useState } from "react";

const initialsFromName = (name) => {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "SS";
  const first = parts[0]?.[0] || "";
  const second = parts.length > 1 ? parts[1]?.[0] : parts[0]?.[1] || "";
  return (first + second).toUpperCase() || "SS";
};

export const ProfileModal = ({ isOpen, onClose }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [success, setSuccess] = useState(false);

  const initials = useMemo(() => initialsFromName(name), [name]);

  useEffect(() => {
    if (!isOpen) return;
    try {
      const stored = window.localStorage.getItem("subsense_user");
      if (stored) {
        const u = JSON.parse(stored);
        setName(u?.name || "");
        setEmail(u?.email || "");
        setPhone(u?.phone || "");
        return;
      }
    } catch (e) {
      // ignore
    }
    setName("Acer User");
    setEmail("");
    setPhone("");
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = () => {
    try {
      window.localStorage.setItem(
        "subsense_user",
        JSON.stringify({ name: name.trim(), email: email.trim(), phone: phone.trim() })
      );
    } catch (e) {
      // ignore
    }
    setSuccess(true);
    window.setTimeout(() => setSuccess(false), 2000);
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.7)",
        zIndex: 70,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        boxSizing: "border-box",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 420,
          background: "#16162a",
          border: "1px solid #2a2a4a",
          borderRadius: 16,
          padding: "2rem",
          boxShadow: "0 25px 45px rgba(0,0,0,0.55)",
          position: "relative",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          style={{
            position: "absolute",
            top: 12,
            right: 12,
            width: 34,
            height: 34,
            borderRadius: 12,
            border: "1px solid rgba(148,163,184,0.18)",
            background: "rgba(2,6,23,0.35)",
            color: "white",
            cursor: "pointer",
            fontWeight: 900,
          }}
          aria-label="Close"
          title="Close"
        >
          ✕
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontWeight: 900,
              letterSpacing: "0.08em",
            }}
          >
            {initials}
          </div>
          <div>
            <div style={{ color: "white", fontWeight: 900, fontSize: 16 }}>
              Profile
            </div>
            <div style={{ color: "#9ca3af", fontSize: 12, marginTop: 6 }}>
              Update your account details.
            </div>
          </div>
        </div>

        <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <div style={{ fontSize: 12, color: "#e5e7eb", fontWeight: 700, marginBottom: 6 }}>
              Full Name
            </div>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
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
            <div style={{ fontSize: 12, color: "#e5e7eb", fontWeight: 700, marginBottom: 6 }}>
              Email
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
            <div style={{ fontSize: 12, color: "#e5e7eb", fontWeight: 700, marginBottom: 6 }}>
              Phone Number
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

          {success && (
            <div
              style={{
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid rgba(16,185,129,0.30)",
                background: "rgba(16,185,129,0.12)",
                color: "#bbf7d0",
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              ✅ Profile updated!
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 6 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: "10px 12px",
                borderRadius: 12,
                border: "none",
                cursor: "pointer",
                background: "#2a2a4a",
                color: "white",
                fontWeight: 800,
                fontSize: 13,
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              style={{
                padding: "10px 12px",
                borderRadius: 12,
                border: "none",
                cursor: "pointer",
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                color: "white",
                fontWeight: 900,
                fontSize: 13,
              }}
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

