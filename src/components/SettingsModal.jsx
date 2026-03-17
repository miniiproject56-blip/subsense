import React, { useEffect, useMemo, useState } from "react";

const SectionTitle = ({ children }) => (
  <div
    style={{
      color: "#818cf8",
      fontSize: "0.75rem",
      fontWeight: 700,
      letterSpacing: 1,
      textTransform: "uppercase",
      marginTop: 18,
      marginBottom: 10,
    }}
  >
    {children}
  </div>
);

const Toggle = ({ value, onChange, label, description }) => {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "10px 12px",
        borderRadius: 14,
        border: "1px solid rgba(148,163,184,0.14)",
        background: "rgba(2,6,23,0.35)",
      }}
    >
      <div>
        <div style={{ color: "white", fontWeight: 800, fontSize: 13 }}>
          {label}
        </div>
        {description ? (
          <div style={{ color: "#9ca3af", fontSize: 12, marginTop: 6 }}>
            {description}
          </div>
        ) : null}
      </div>

      <div
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        style={{
          width: 48,
          height: 26,
          borderRadius: 999,
          background: value ? "#6366f1" : "#4b5563",
          position: "relative",
          cursor: "pointer",
          border: "1px solid rgba(0,0,0,0.2)",
          boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)",
          flexShrink: 0,
        }}
        title={value ? "On" : "Off"}
      >
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: "50%",
            background: "white",
            position: "absolute",
            top: 1.5,
            left: value ? 24 : 2,
            transition: "left 160ms ease",
            boxShadow: "0 6px 14px rgba(0,0,0,0.35)",
          }}
        />
      </div>
    </div>
  );
};

export const SettingsModal = ({
  isOpen,
  onClose,
  theme,
  onThemeChange,
  settings,
  onSettingsChange,
  currency,
  onCurrencyChange,
  onClearAllSubscriptions,
  onShowToast,
}) => {
  const [hoverDanger, setHoverDanger] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    try {
      const s = JSON.parse(window.localStorage.getItem("subsense_settings"));
      const nextSettings = {
        renewalReminders: true,
        budgetAlerts: true,
        weeklySummary: false,
        showInactive: true,
        compactView: false,
        ...(s || {}),
      };
      onSettingsChange?.(nextSettings);
    } catch (e) {
      onSettingsChange?.({
        renewalReminders: true,
        budgetAlerts: true,
        weeklySummary: false,
        showInactive: true,
        compactView: false,
      });
    }
    try {
      const t = window.localStorage.getItem("subsense_theme") || "dark";
      onThemeChange?.(t === "light" ? "light" : "dark");
    } catch (e) {
      // ignore
    }
    try {
      const c = window.localStorage.getItem("subsense_currency") || "₹";
      onCurrencyChange?.(c);
    } catch (e) {
      // ignore
    }
  }, [isOpen, onSettingsChange, onThemeChange, onCurrencyChange]);

  const effectiveSettings = useMemo(() => {
    return {
      renewalReminders: true,
      budgetAlerts: true,
      weeklySummary: false,
      showInactive: true,
      compactView: false,
      ...(settings || {}),
    };
  }, [settings]);

  if (!isOpen) return null;

  const dangerButtonStyle = (kind) => ({
    width: "100%",
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid rgba(239,68,68,0.25)",
    background: hoverDanger === kind ? "rgba(239,68,68,0.18)" : "rgba(239,68,68,0.10)",
    color: "#fecaca",
    cursor: "pointer",
    fontWeight: 900,
    fontSize: 13,
    textAlign: "left",
  });

  const saveSettings = (next) => {
    onSettingsChange?.(next);
    try {
      window.localStorage.setItem("subsense_settings", JSON.stringify(next));
    } catch (e) {
      // ignore
    }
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
          width: 460,
          maxHeight: "80vh",
          overflowY: "auto",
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

        <div style={{ color: "white", fontWeight: 900, fontSize: 16 }}>
          Settings
        </div>
        <div style={{ color: "#9ca3af", fontSize: 12, marginTop: 6 }}>
          Customize SubSense to your preferences.
        </div>

        <SectionTitle>Appearance</SectionTitle>
        <Toggle
          value={theme === "dark"}
          onChange={(v) => {
            const nextTheme = v ? "dark" : "light";
            onThemeChange?.(nextTheme);
            try {
              window.localStorage.setItem("subsense_theme", nextTheme);
            } catch (e) {
              // ignore
            }
          }}
          label="Dark / Light mode"
          description="Switch the whole app theme instantly."
        />

        <SectionTitle>Notifications</SectionTitle>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Toggle
            value={effectiveSettings.renewalReminders}
            onChange={(v) =>
              saveSettings({ ...effectiveSettings, renewalReminders: v })
            }
            label="Renewal Reminders"
            description="Get reminders before renewals."
          />
          <Toggle
            value={effectiveSettings.budgetAlerts}
            onChange={(v) => saveSettings({ ...effectiveSettings, budgetAlerts: v })}
            label="Budget Alerts"
            description="Warn when you exceed your monthly budget."
          />
          <Toggle
            value={effectiveSettings.weeklySummary}
            onChange={(v) => saveSettings({ ...effectiveSettings, weeklySummary: v })}
            label="Weekly Summary"
            description="Weekly summary of spending trends."
          />
        </div>

        <SectionTitle>Currency</SectionTitle>
        <div
          style={{
            padding: "10px 12px",
            borderRadius: 14,
            border: "1px solid rgba(148,163,184,0.14)",
            background: "rgba(2,6,23,0.35)",
          }}
        >
          <div style={{ color: "white", fontWeight: 800, fontSize: 13 }}>
            Currency Symbol
          </div>
          <div style={{ color: "#9ca3af", fontSize: 12, marginTop: 6 }}>
            UI only (no conversion).
          </div>
          <select
            value={currency}
            onChange={(e) => {
              const next = e.target.value;
              onCurrencyChange?.(next);
              try {
                window.localStorage.setItem("subsense_currency", next);
              } catch (err) {
                // ignore
              }
            }}
            style={{
              marginTop: 10,
              width: "100%",
              padding: "10px 12px",
              borderRadius: 12,
              border: "1px solid rgba(148,163,184,0.18)",
              background: "#0b1020",
              color: "white",
              outline: "none",
              fontSize: 13,
              appearance: "none",
              WebkitAppearance: "none",
            }}
          >
            <option value="₹">₹ INR</option>
            <option value="$">$ USD</option>
            <option value="€">€ EUR</option>
            <option value="£">£ GBP</option>
            <option value="¥">¥ JPY</option>
          </select>
        </div>

        <SectionTitle>Subscription View</SectionTitle>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Toggle
            value={effectiveSettings.showInactive}
            onChange={(v) => saveSettings({ ...effectiveSettings, showInactive: v })}
            label="Show inactive subscriptions"
            description="Toggle visibility of paused subscriptions."
          />
          <Toggle
            value={effectiveSettings.compactView}
            onChange={(v) => saveSettings({ ...effectiveSettings, compactView: v })}
            label="Compact card view"
            description="Denser cards with smaller spacing."
          />
        </div>

        <SectionTitle>Danger Zone</SectionTitle>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button
            type="button"
            onMouseEnter={() => setHoverDanger("clear")}
            onMouseLeave={() => setHoverDanger(null)}
            onClick={() => {
              const ok = window.confirm(
                "⚠️ Are you sure? This will permanently delete ALL your subscriptions and cannot be undone."
              );
              if (!ok) return;
              onClearAllSubscriptions?.();
              onShowToast?.("All subscriptions cleared");
              onClose?.();
            }}
            style={{
              background: "#1a0f0f",
              border: "1px solid #ef444455",
              color: "#ef4444",
              padding: "0.8rem",
              borderRadius: 8,
              width: "100%",
              cursor: "pointer",
              fontWeight: 600,
              textAlign: "left",
            }}
          >
            🗑️ Clear All Subscriptions
          </button>
        </div>
      </div>
    </div>
  );
};

