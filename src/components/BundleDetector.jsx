import React, { useMemo } from "react";

const formatCurrency = (amount, currencySymbol) =>
  `${currencySymbol}${Number(amount || 0).toLocaleString("en-IN")}`;

const toMonthly = (sub) =>
  sub.billingCycle === "monthly" ? sub.cost : sub.cost / 12;

const classify = (sub) => {
  const cat = String(sub.category || "").toLowerCase();
  const name = String(sub.name || "").toLowerCase();

  if (cat.includes("music") || name.includes("spotify") || name.includes("music"))
    return "Music";
  if (
    cat.includes("product") ||
    name.includes("notion") ||
    name.includes("office") ||
    name.includes("workspace")
  )
    return "Productivity";
  if (
    cat.includes("cloud") ||
    name.includes("icloud") ||
    name.includes("google one") ||
    name.includes("drive") ||
    name.includes("dropbox") ||
    name.includes("onedrive")
  )
    return "Cloud";
  if (
    cat.includes("stream") ||
    cat.includes("entertain") ||
    name.includes("netflix") ||
    name.includes("prime") ||
    name.includes("hotstar") ||
    name.includes("youtube") ||
    name.includes("hulu")
  )
    return "Streaming";

  return null;
};

const icons = {
  Streaming: "📺",
  Music: "🎧",
  Productivity: "🧩",
  Cloud: "☁️",
};

export const BundleDetector = ({ subscriptions, currencySymbol = "₹", theme = "dark" }) => {
  const overlaps = useMemo(() => {
    const active = (subscriptions || []).filter((s) => s.isActive);
    const grouped = {};
    active.forEach((s) => {
      const key = classify(s);
      if (!key) return;
      grouped[key] = grouped[key] || [];
      grouped[key].push(s);
    });

    const warnings = Object.entries(grouped)
      .filter(([, list]) => list.length >= 2)
      .map(([key, list]) => {
        const monthlyCosts = list.map((s) => ({
          sub: s,
          monthly: toMonthly(s),
        }));
        monthlyCosts.sort((a, b) => a.monthly - b.monthly);
        const total = monthlyCosts.reduce((acc, x) => acc + x.monthly, 0);
        const cheapest = monthlyCosts[0];
        const potential = total - cheapest.monthly;
        return {
          key,
          list: monthlyCosts,
          total,
          cheapest,
          potential,
        };
      });

    return warnings;
  }, [subscriptions]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ color: "white", fontWeight: 700, fontSize: 14 }}>
        📦 Bundle Alerts
      </div>

      {overlaps.length === 0 ? (
        <div
          style={{
            background: "#0f1a0f",
            borderRadius: 16,
            padding: 14,
            border: "1px solid #10b98133",
            color: "#bbf7d0",
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          ✅ No redundant subscriptions detected!
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 12,
          }}
        >
          {overlaps.map((o) => (
            <div
              key={o.key}
              style={{
                background: "#1a0f0f",
                borderRadius: 16,
                padding: 14,
                border: "1px solid #ef444433",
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
                  <div style={{ fontSize: 18 }}>{icons[o.key] || "⚠️"}</div>
                  <div style={{ color: "white", fontWeight: 800, fontSize: 13 }}>
                    You have {o.list.length} {o.key.toLowerCase()} services
                  </div>
                </div>
                <div style={{ fontSize: 12, color: "#fecaca", fontWeight: 800 }}>
                  Save {formatCurrency(Math.round(o.potential), currencySymbol)}/month
                </div>
              </div>

              <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
                {o.list.map(({ sub, monthly }) => (
                  <div
                    key={sub.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                      fontSize: 12,
                      color: "#e5e7eb",
                      background: "rgba(2,6,23,0.35)",
                      padding: "6px 8px",
                      borderRadius: 12,
                      border: "1px solid rgba(148,163,184,0.12)",
                    }}
                  >
                    <span>
                      {sub.emoji} {sub.name}
                    </span>
                    <span style={{ color: "#fecaca", fontWeight: 700 }}>
                      {formatCurrency(Math.round(monthly), currencySymbol)}/mo
                    </span>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 10, fontSize: 12, color: "#9ca3af" }}>
                Consider keeping{" "}
                <span style={{ color: "#fecaca", fontWeight: 800 }}>
                  {o.cheapest.sub.name}
                </span>{" "}
                (cheapest) and consolidating the rest.
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

