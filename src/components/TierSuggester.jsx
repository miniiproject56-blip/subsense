import React, { useMemo } from "react";
import { tierSuggestions } from "../data/tierSuggestions";

const formatCurrency = (amount, currencySymbol) =>
  `${currencySymbol}${Number(amount || 0).toLocaleString("en-IN")}`;

const normalizeName = (v) =>
  String(v || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "")
    .trim();

const isMatch = (serviceName, subName) => {
  const a = normalizeName(serviceName);
  const b = normalizeName(subName);
  if (!a || !b) return false;
  if (b.includes(a) || a.includes(b)) return true;

  // lightweight aliases for common names
  if (a === "adobecc" && (b.includes("adobe") || b.includes("creativecloud")))
    return true;
  return false;
};

export const TierSuggester = ({ subscriptions, currencySymbol = "₹", theme = "dark" }) => {
  const matched = useMemo(() => {
    const activeSubs = (subscriptions || []).filter((s) => s.isActive);
    return tierSuggestions
      .map((suggestion) => {
        const sub = activeSubs.find((s) => isMatch(suggestion.service, s.name));
        if (!sub) return null;
        return { suggestion, sub };
      })
      .filter(Boolean);
  }, [subscriptions]);

  const totalPotential = useMemo(() => {
    return matched.reduce((acc, m) => acc + (m.suggestion.saving || 0), 0);
  }, [matched]);

  return (
    <div
      style={{
        background: "#0f1a2a",
        borderRadius: 16,
        padding: 16,
        border: "1px solid #6366f133",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <div>
          <div style={{ color: theme === "light" ? "#0f172a" : "white", fontWeight: 700, fontSize: 14 }}>
            🏷️ Free vs Paid Tier Suggester
          </div>
          <div style={{ fontSize: 12, color: theme === "light" ? "#64748b" : "#9ca3af", marginTop: 6 }}>
            Quick wins to reduce spend without losing core value.
          </div>
        </div>
        <div style={{ fontSize: 12, color: "#86efac", fontWeight: 700 }}>
          Total potential: {formatCurrency(totalPotential, currencySymbol)}/month
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        {matched.length === 0 ? (
          <div
            style={{
              padding: 12,
              borderRadius: 14,
              background: "rgba(16,185,129,0.12)",
              border: "1px solid #10b98133",
              color: "#bbf7d0",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Your current plans look optimized! 🎉
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 12,
            }}
          >
            {matched.map(({ suggestion, sub }) => (
              <div
                key={`${suggestion.service}-${sub.id}`}
                style={{
                  background: "rgba(2,6,23,0.55)",
                  borderRadius: 16,
                  padding: 14,
                  border: "1px solid rgba(148,163,184,0.18)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ fontSize: 18 }}>{sub.emoji || "✨"}</div>
                    <div style={{ color: theme === "light" ? "#0f172a" : "white", fontWeight: 700, fontSize: 13 }}>
                      {suggestion.service}
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: "#86efac", fontWeight: 700 }}>
                    Save {formatCurrency(suggestion.saving, currencySymbol)}/month
                  </div>
                </div>

                <div style={{ marginTop: 10, fontSize: 12, color: "#e5e7eb" }}>
                  Switch from{" "}
                  <span style={{ color: "#c7d2fe", fontWeight: 700 }}>
                    {suggestion.current}
                  </span>{" "}
                  to{" "}
                  <span style={{ color: "#c7d2fe", fontWeight: 700 }}>
                    {suggestion.suggestion}
                  </span>
                </div>
                <div style={{ marginTop: 8, fontSize: 12, color: "#9ca3af" }}>
                  {suggestion.tip}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

