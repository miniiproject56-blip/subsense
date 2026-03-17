import React, { useMemo } from "react";

const formatCurrency = (amount, currencySymbol) =>
  `${currencySymbol}${Number(amount || 0).toLocaleString("en-IN")}`;

const isWithinNextDays = (dateStr, days = 7) => {
  if (!dateStr) return false;
  const today = new Date();
  const target = new Date(dateStr);
  const diffMs = target.setHours(0, 0, 0, 0) - today.setHours(0, 0, 0, 0);
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= days;
};

export const RenewalAlerts = ({ subscriptions, currencySymbol = "₹", theme = "dark" }) => {
  const upcoming = useMemo(() => {
    return subscriptions
      .filter((s) => s.isActive && isWithinNextDays(s.nextRenewal, 7))
      .sort(
        (a, b) => new Date(a.nextRenewal) - new Date(b.nextRenewal)
      );
  }, [subscriptions]);

  return (
    <div
      style={{
        background: theme === "light" ? "#ffffff" : "#141427",
        borderRadius: 16,
        padding: 16,
        border:
          theme === "light"
            ? "1px solid #e2e8f0"
            : "1px solid rgba(248, 250, 252, 0.06)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span style={{ fontSize: 16 }}>⏰</span>
          <span
            style={{
              color: theme === "light" ? "#0f172a" : "white",
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            Renewals in next 7 days
          </span>
        </div>
        <span
          style={{
            fontSize: 11,
            color: theme === "light" ? "#64748b" : "#9ca3af",
          }}
        >
          {upcoming.length} due
        </span>
      </div>
      {upcoming.length === 0 ? (
        <div
          style={{
            fontSize: 12,
            color: theme === "light" ? "#64748b" : "#9ca3af",
          }}
        >
          All clear. No renewals coming up this week.
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          {upcoming.map((sub) => {
            const date = new Date(sub.nextRenewal);
            const today = new Date();
            const diffMs =
              date.setHours(0, 0, 0, 0) -
              today.setHours(0, 0, 0, 0);
            const diffDays = Math.round(
              diffMs / (1000 * 60 * 60 * 24)
            );

            return (
              <div
                key={sub.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "6px 8px",
                  borderRadius: 10,
                  background:
                    "linear-gradient(90deg, rgba(251,191,36,0.12), rgba(251,113,133,0.18))",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <span
                    style={{
                      fontSize: 18,
                    }}
                  >
                    {sub.emoji}
                  </span>
                  <div>
                    <div
                      style={{
                        fontSize: 13,
                        color: theme === "light" ? "#0f172a" : "white",
                        fontWeight: 500,
                      }}
                    >
                      {sub.name}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "#e5e7eb",
                      }}
                    >
                      {date.toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                      })}
                      {" · "}
                      {formatCurrency(sub.cost, currencySymbol)} /{" "}
                      {sub.billingCycle === "monthly" ? "month" : "year"}
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "#f97316",
                    fontWeight: 500,
                  }}
                >
                  in {diffDays} day{diffDays === 1 ? "" : "s"}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

