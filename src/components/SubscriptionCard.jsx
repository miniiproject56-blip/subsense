import React from "react";

const usageColors = {
  high: "#22c55e",
  medium: "#eab308",
  low: "#fb923c",
  unused: "#ef4444",
};

const formatCurrency = (amount, currencySymbol) =>
  `${currencySymbol}${Number(amount || 0).toLocaleString("en-IN")}`;

const getDaysUntilRenewal = (dateStr) => {
  if (!dateStr) return null;
  const today = new Date();
  const target = new Date(dateStr);
  const diffMs = target.setHours(0, 0, 0, 0) - today.setHours(0, 0, 0, 0);
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};

export const SubscriptionCard = ({
  subscription,
  onToggleActive,
  onRemove,
  onEdit,
  compact,
  currencySymbol = "₹",
  theme = "dark",
}) => {
  const {
    name,
    category,
    cost,
    billingCycle,
    nextRenewal,
    emoji,
    isActive,
    usageLevel,
  } = subscription;

  const daysUntil = getDaysUntilRenewal(nextRenewal);
  const cardBg = theme === "light" ? "#ffffff" : "#141427";
  const cardBorder =
    theme === "light" ? "1px solid #e2e8f0" : "1px solid rgba(148, 163, 184, 0.2)";
  const text = theme === "light" ? "#0f172a" : "white";
  const muted = theme === "light" ? "#64748b" : "#9ca3af";
  const softText = theme === "light" ? "#334155" : "#e5e7eb";
  const pillBg =
    theme === "light"
      ? "linear-gradient(135deg, rgba(99,102,241,0.12), rgba(129,140,248,0.10))"
      : "linear-gradient(135deg, rgba(99,102,241,0.25), rgba(129,140,248,0.2))";
  const pillBorder =
    theme === "light"
      ? "1px solid rgba(99,102,241,0.25)"
      : "1px solid rgba(129,140,248,0.5)";
  const pillText = theme === "light" ? "#3730a3" : "#c7d2fe";

  return (
    <div
      style={{
        background: cardBg,
        borderRadius: 16,
        padding: compact ? "0.6rem" : "1.2rem",
        border: cardBorder,
        display: "flex",
        flexDirection: "column",
        gap: compact ? 10 : 12,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              fontSize: compact ? "1.2rem" : "1.8rem",
            }}
          >
            {emoji}
          </div>
          <div>
            <div
              style={{
                color: text,
                fontWeight: 600,
                fontSize: compact ? 14 : 16,
              }}
            >
              {name}
            </div>
            <div
              style={{
                marginTop: 4,
                display: "inline-flex",
                alignItems: "center",
                padding: "2px 8px",
                borderRadius: 999,
                background: pillBg,
                border: pillBorder,
                fontSize: 11,
                color: pillText,
              }}
            >
              {category}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            onClick={() => onEdit?.(subscription)}
            aria-label="Edit subscription"
            title="Edit"
            style={{
              background: "transparent",
              border: "1px solid rgba(129,140,248,0.55)",
              color: pillText,
              fontSize: 12,
              padding: "4px 8px",
              borderRadius: 999,
              cursor: "pointer",
            }}
          >
            ✏️
          </button>
          <button
            type="button"
            onClick={() => onRemove(subscription.id)}
            style={{
              background: "transparent",
              border: "1px solid rgba(248,113,113,0.7)",
              color: "#fecaca",
              fontSize: 11,
              padding: "4px 8px",
              borderRadius: 999,
              cursor: "pointer",
            }}
          >
            Remove
          </button>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          rowGap: 8,
        }}
      >
        <div>
          <div
            style={{
              color: text,
              fontWeight: 600,
              fontSize: compact ? 15 : 18,
            }}
          >
            {formatCurrency(cost, currencySymbol)}
            <span
              style={{
                fontSize: 12,
                color: muted,
                marginLeft: 4,
              }}
            >
              / {billingCycle === "monthly" ? "month" : "year"}
            </span>
          </div>
          <div
            style={{
              marginTop: 6,
              fontSize: 12,
              color: muted,
            }}
          >
            Next renewal:{" "}
            <span style={{ color: softText }}>
              {nextRenewal
                ? new Date(nextRenewal).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "N/A"}
            </span>
            {!compact && typeof daysUntil === "number" && daysUntil >= 0 && (
              <span style={{ color: "#a5b4fc" }}>
                {" "}
                · in {daysUntil} day{daysUntil === 1 ? "" : "s"}
              </span>
            )}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: 6,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              color: softText,
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                backgroundColor: usageColors[usageLevel] || "#9ca3af",
              }}
            />
            <span
              style={{
                textTransform: "capitalize",
              }}
            >
              {usageLevel} usage
            </span>
          </div>
          <button
            onClick={() => onToggleActive(subscription.id)}
            style={{
              marginTop: 2,
              padding: "6px 12px",
              borderRadius: 999,
              border: "none",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 500,
              background: isActive
                ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
                : theme === "light"
                  ? "#e2e8f0"
                  : "rgba(55,65,81,0.9)",
              color: isActive ? "white" : theme === "light" ? "#0f172a" : "white",
            }}
          >
            {isActive ? "Pause" : "Activate"}
          </button>
        </div>
      </div>
    </div>
  );
};

