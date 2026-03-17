import React, { useMemo, useState } from "react";

const formatCurrency = (amount, currencySymbol) =>
  `${currencySymbol}${Number(amount || 0).toLocaleString("en-IN")}`;

export const AnnualSwitcher = ({
  subscriptions,
  updateBillingCycle,
  currencySymbol = "₹",
  theme = "dark",
}) => {
  const [show, setShow] = useState(false);

  const monthlySubs = useMemo(() => {
    return (subscriptions || [])
      .filter((s) => s.isActive && s.billingCycle === "monthly")
      .map((s) => {
        const currentYearly = s.cost * 12;
        const annual = s.cost * 10;
        const saving = s.cost * 2;
        return {
          ...s,
          currentYearly,
          annual,
          saving,
        };
      })
      .sort((a, b) => b.saving - a.saving);
  }, [subscriptions]);

  const totalSavings = useMemo(() => {
    return monthlySubs.reduce((acc, s) => acc + s.saving, 0);
  }, [monthlySubs]);

  return (
    <div
      style={{
        background: theme === "light" ? "#ffffff" : "#16162a",
        borderRadius: 16,
        padding: 16,
        border: theme === "light" ? "1px solid #e2e8f0" : "1px solid rgba(148, 163, 184, 0.2)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <div>
          <div style={{ color: theme === "light" ? "#0f172a" : "white", fontWeight: 800, fontSize: 14 }}>
            🔁 Annual vs Monthly Savings
          </div>
          <div style={{ fontSize: 12, color: theme === "light" ? "#64748b" : "#9ca3af", marginTop: 6 }}>
            Estimate savings if you switch monthly plans to annual (2 months free).
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          style={{
            padding: "7px 12px",
            borderRadius: 999,
            border: "1px solid rgba(99,102,241,0.55)",
            background: show
              ? "linear-gradient(135deg, rgba(99,102,241,0.35), rgba(139,92,246,0.25))"
              : "transparent",
            color: "#c7d2fe",
            fontSize: 12,
            fontWeight: 800,
            cursor: "pointer",
          }}
        >
          💡 {show ? "Hide Annual Savings" : "Show Annual Savings"}
        </button>
      </div>

      {!show ? null : (
        <div style={{ marginTop: 12 }}>
          {monthlySubs.length === 0 ? (
            <div style={{ fontSize: 12, color: theme === "light" ? "#64748b" : "#9ca3af" }}>
              No active monthly subscriptions to optimize.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {monthlySubs.map((s) => (
                <div
                  key={s.id}
                  style={{
                    background: "rgba(2,6,23,0.35)",
                    borderRadius: 14,
                    padding: 12,
                    border: "1px solid rgba(148,163,184,0.16)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ fontSize: 18 }}>{s.emoji}</div>
                    <div>
                      <div style={{ color: theme === "light" ? "#0f172a" : "white", fontWeight: 800, fontSize: 13 }}>
                        {s.name}
                      </div>
                      <div style={{ fontSize: 12, color: theme === "light" ? "#64748b" : "#9ca3af", marginTop: 3 }}>
                        Pay monthly:{" "}
                        <span style={{ color: theme === "light" ? "#0f172a" : "#e5e7eb", fontWeight: 700 }}>
                          {formatCurrency(Math.round(s.currentYearly), currencySymbol)}/year
                        </span>
                        {"  "}· Annual plan:{" "}
                        <span style={{ color: "#c7d2fe", fontWeight: 800 }}>
                          {formatCurrency(Math.round(s.annual), currencySymbol)}/year
                        </span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ fontSize: 12, color: "#86efac", fontWeight: 900 }}>
                      Save {formatCurrency(Math.round(s.saving), currencySymbol)}/year
                    </div>
                    <button
                      type="button"
                      onClick={() => updateBillingCycle?.(s.id, "yearly")}
                      style={{
                        padding: "7px 10px",
                        borderRadius: 12,
                        border: "none",
                        cursor: "pointer",
                        background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                        color: "white",
                        fontWeight: 800,
                        fontSize: 12,
                      }}
                    >
                      Switch to Annual
                    </button>
                  </div>
                </div>
              ))}

              <div
                style={{
                  marginTop: 4,
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 10,
                  alignItems: "center",
                  paddingTop: 8,
                  borderTop: "1px solid rgba(148,163,184,0.18)",
                }}
              >
                <div style={{ fontSize: 12, color: "#9ca3af" }}>
                  Switch all to annual
                </div>
                <div style={{ fontSize: 13, color: "#86efac", fontWeight: 900 }}>
                  → Save {formatCurrency(Math.round(totalSavings), currencySymbol)}/year
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

