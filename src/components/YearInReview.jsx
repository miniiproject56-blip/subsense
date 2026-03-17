import React, { useMemo, useState } from "react";

const formatCurrency = (amount, currencySymbol) =>
  `${currencySymbol}${Number(amount || 0).toLocaleString("en-IN")}`;

const Row = ({ icon, label, value }) => {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "10px 12px",
        borderRadius: 14,
        background: "rgba(2,6,23,0.35)",
        border: "1px solid rgba(148,163,184,0.14)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ fontSize: 16 }}>{icon}</div>
        <div style={{ fontSize: 12, color: "#e5e7eb", fontWeight: 700 }}>
          {label}
        </div>
      </div>
      <div style={{ fontSize: 12, color: "#818cf8", fontWeight: 900 }}>
        {value}
      </div>
    </div>
  );
};

export const YearInReview = ({
  subscriptions,
  totalMonthly,
  categoryTotals,
  unusedSubs,
  potentialSavings,
  currencySymbol = "₹",
  theme = "dark",
}) => {
  const year = new Date().getFullYear();

  const computed = useMemo(() => {
    const active = (subscriptions || []).filter((s) => s.isActive);
    const totalYearlySpend = totalMonthly * 12;

    const categoryEntries = Object.entries(categoryTotals || {});
    categoryEntries.sort((a, b) => b[1] - a[1]);
    const mostCategory = categoryEntries[0] || ["—", 0];

    const priciest = active
      .slice()
      .map((s) => ({
        ...s,
        monthly: s.billingCycle === "monthly" ? s.cost : s.cost / 12,
      }))
      .sort((a, b) => b.monthly - a.monthly)[0];

    const unusedCount = (unusedSubs || []).length;
    const potentialYearlySavings = potentialSavings * 12;

    const activeCount = active.length;
    const totalCount = (subscriptions || []).length;

    return {
      totalYearlySpend,
      mostCategoryName: mostCategory[0],
      mostCategoryMonthly: mostCategory[1] || 0,
      priciestName: priciest ? priciest.name : "—",
      priciestMonthly: priciest ? priciest.monthly : 0,
      unusedCount,
      potentialYearlySavings,
      activeCount,
      totalCount,
    };
  }, [subscriptions, totalMonthly, categoryTotals, unusedSubs, potentialSavings]);

  const [copied, setCopied] = useState(false);

  const summaryText = useMemo(() => {
    return [
      `📊 SubSense Wrapped ${year}`,
      `Spent: ${formatCurrency(Math.round(computed.totalYearlySpend), currencySymbol)}/year`,
      `Biggest category: ${computed.mostCategoryName} (${formatCurrency(
        Math.round(computed.mostCategoryMonthly * 12),
        currencySymbol
      )}/year)`,
      `Priciest sub: ${computed.priciestName} (${formatCurrency(
        Math.round(computed.priciestMonthly),
        currencySymbol
      )}/month)`,
      `Unused subs: ${computed.unusedCount} (potential save ${formatCurrency(
        Math.round(computed.potentialYearlySavings),
        currencySymbol
      )}/year)`,
      `Active: ${computed.activeCount}/${computed.totalCount}`,
    ].join("\n");
  }, [computed, year]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      // fallback
      try {
        const ta = document.createElement("textarea");
        ta.value = summaryText;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        alert("Could not copy to clipboard");
      }
    }
  };

  return (
    <div
      style={{
        background:
          theme === "light"
            ? "linear-gradient(135deg, #ffffff, #f1f5f9)"
            : "linear-gradient(135deg, #1a1a3a, #0f0f1a)",
        borderRadius: 18,
        padding: 16,
        border: theme === "light" ? "1px solid #e2e8f0" : "1px solid #6366f155",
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
          <div style={{ color: theme === "light" ? "#0f172a" : "white", fontWeight: 900, fontSize: 15 }}>
            📊 Your {year} Subscription Wrapped
          </div>
          <div style={{ fontSize: 12, color: theme === "light" ? "#64748b" : "#9ca3af", marginTop: 6 }}>
            A quick snapshot of how subscriptions shaped your year.
          </div>
        </div>
        <button
          type="button"
          onClick={handleShare}
          style={{
            padding: "7px 12px",
            borderRadius: 12,
            border: "none",
            cursor: "pointer",
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            color: "white",
            fontWeight: 900,
            fontSize: 12,
          }}
        >
          {copied ? "Copied! ✅" : "Share Summary"}
        </button>
      </div>

      <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
        <Row
          icon="💳"
          label="You spent this year on subscriptions"
          value={`${formatCurrency(Math.round(computed.totalYearlySpend), currencySymbol)}/year`}
        />
        <Row
          icon="🏆"
          label="Your biggest category"
          value={`${computed.mostCategoryName} · ${formatCurrency(
            Math.round(computed.mostCategoryMonthly * 12),
            currencySymbol
          )}/year`}
        />
        <Row
          icon="💎"
          label="Your priciest subscription"
          value={`${computed.priciestName} · ${formatCurrency(
            Math.round(computed.priciestMonthly),
            currencySymbol
          )}/month`}
        />
        <Row
          icon="🕳️"
          label="Unused subs draining"
          value={`${computed.unusedCount} · ${formatCurrency(
            Math.round(computed.potentialYearlySavings),
            currencySymbol
          )}/year`}
        />
        <Row
          icon="🧹"
          label="You could save by cleaning up unused subs"
          value={`${formatCurrency(Math.round(computed.potentialYearlySavings), currencySymbol)}/year`}
        />
        <Row
          icon="📌"
          label="Active vs total subscriptions"
          value={`${computed.activeCount}/${computed.totalCount}`}
        />
      </div>
    </div>
  );
};

