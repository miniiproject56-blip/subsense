import React from "react";

const formatCurrency = (amount, currencySymbol) =>
  `${currencySymbol}${Number(amount || 0).toLocaleString("en-IN")}`;

export const CategoryBreakdown = ({
  categoryTotals,
  totalMonthly,
  currencySymbol = "₹",
  theme = "dark",
}) => {
  const entries = Object.entries(categoryTotals || {}).sort(
    (a, b) => b[1] - a[1]
  );

  return (
    <div
      style={{
        background: theme === "light" ? "#ffffff" : "#141427",
        borderRadius: 16,
        padding: 16,
        border: theme === "light" ? "1px solid #e2e8f0" : "1px solid rgba(148, 163, 184, 0.2)",
      }}
    >
      <div
        style={{
          color: theme === "light" ? "#0f172a" : "white",
          fontWeight: 600,
          fontSize: 14,
          marginBottom: 12,
        }}
      >
        Category Breakdown
      </div>
      {entries.length === 0 ? (
        <div
          style={{
            fontSize: 12,
            color: theme === "light" ? "#64748b" : "#9ca3af",
          }}
        >
          No active subscriptions.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {entries.map(([category, amount]) => {
            const percentage =
              totalMonthly > 0 ? Math.round((amount / totalMonthly) * 100) : 0;
            return (
              <div
                key={category}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 12,
                    color: theme === "light" ? "#334155" : "#e5e7eb",
                  }}
                >
                  <span>{category}</span>
                  <span style={{ color: "#a5b4fc" }}>
                    {formatCurrency(amount, currencySymbol)} · {percentage}%
                  </span>
                </div>
                <div
                  style={{
                    width: "100%",
                    height: 8,
                    borderRadius: 999,
                    background: "rgba(31,41,55,0.9)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${percentage}%`,
                      height: "100%",
                      background:
                        "linear-gradient(90deg, #6366f1, #8b5cf6, #ec4899)",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

