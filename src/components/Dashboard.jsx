import React, { useEffect, useMemo, useState } from "react";
import { SubscriptionCard } from "./SubscriptionCard";
import { SpendingChart } from "./SpendingChart";
import { CategoryBreakdown } from "./CategoryBreakdown";
import { RenewalAlerts } from "./RenewalAlerts";
import { AnnualSwitcher } from "./AnnualSwitcher";
import { TierSuggester } from "./TierSuggester";
import { BundleDetector } from "./BundleDetector";
import { YearInReview } from "./YearInReview";
import { SubscriptionCalendar } from "./SubscriptionCalendar";

const formatCurrency = (amount, currencySymbol) =>
  `${currencySymbol}${Number(amount || 0).toLocaleString("en-IN")}`;

const toMonthly = (sub) =>
  sub.billingCycle === "monthly" ? sub.cost : sub.cost / 12;

export const Dashboard = ({
  subscriptions,
  removeSubscription,
  toggleActive,
  updateSubscription,
  cancelAllUnused,
  updateBillingCycle,
  totalMonthly,
  totalYearly,
  unusedSubs,
  potentialSavings,
  categoryTotals,
  onAddSubscriptionClick,
  onEditSubscriptionClick,
  theme = "dark",
  currencySymbol = "₹",
  showRenewalAlerts = true,
  showBudgetAlerts = true,
  showInactive = true,
  isCompact = false,
}) => {
  const activeCount = subscriptions.filter((s) => s.isActive).length;

  const BUDGET_KEY = "subsense_monthly_budget_v1";
  const [budget, setBudget] = useState("");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(BUDGET_KEY);
      if (stored !== null) setBudget(stored);
    } catch (e) {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(BUDGET_KEY, budget);
    } catch (e) {
      // ignore
    }
  }, [budget]);

  const budgetNumber = useMemo(() => {
    const n = parseFloat(budget);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }, [budget]);

  const budgetPercent = useMemo(() => {
    if (!budgetNumber) return 0;
    return Math.round((totalMonthly / budgetNumber) * 100);
  }, [budgetNumber, totalMonthly]);

  const budgetBarColor = useMemo(() => {
    if (!budgetNumber) return "rgba(99,102,241,0.7)";
    if (budgetPercent < 70) return "#22c55e";
    if (budgetPercent < 100) return "#eab308";
    return "#ef4444";
  }, [budgetNumber, budgetPercent]);

  const activeUnusedMonthly = useMemo(() => {
    return subscriptions.reduce((acc, s) => {
      if (!s.isActive) return acc;
      if (s.usageLevel !== "unused") return acc;
      return acc + toMonthly(s);
    }, 0);
  }, [subscriptions]);

  const activeLowMonthly = useMemo(() => {
    return subscriptions.reduce((acc, s) => {
      if (!s.isActive) return acc;
      if (s.usageLevel !== "low") return acc;
      return acc + toMonthly(s);
    }, 0);
  }, [subscriptions]);

  const handleEdit = (sub) => {
    onEditSubscriptionClick?.(sub);
  };

  const [viewMode, setViewMode] = useState("grid"); // 'grid' | 'calendar'
  const [showWrapped, setShowWrapped] = useState(false);

  const visibleSubscriptions = useMemo(() => {
    if (showInactive) return subscriptions;
    return subscriptions.filter((s) => s.isActive);
  }, [subscriptions, showInactive]);

  const palette = useMemo(() => {
    if (theme === "light") {
      return {
        pageBg: "#f1f5f9",
        pageText: "#1e293b",
        muted: "#64748b",
        cardBg: "#ffffff",
        cardBorder: "#e2e8f0",
        inputBg: "#ffffff",
        inputBorder: "rgba(148,163,184,0.55)",
        chipBg: "#ffffff",
        chipBorder: "rgba(148,163,184,0.55)",
        chipText: "#1e293b",
      };
    }
    return {
      pageBg: "#0f0f1a",
      pageText: "white",
      muted: "#9ca3af",
      cardBg: "#16162a",
      cardBorder: "#2a2a4a",
      inputBg: "#0b1020",
      inputBorder: "rgba(55,65,81,0.9)",
      chipBg: "rgba(2,6,23,0.35)",
      chipBorder: "rgba(148,163,184,0.16)",
      chipText: "white",
    };
  }, [theme]);

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: palette.pageBg,
        color: palette.pageText,
        padding: "80px 16px 24px 16px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          maxWidth: 1120,
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "wrap",
            rowGap: 8,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 600,
              }}
            >
              Overview
            </div>
            <div
              style={{
                fontSize: 12,
                color: palette.muted,
                marginTop: 4,
              }}
            >
              Track your recurring subscriptions in one clean dashboard.
            </div>
          </div>
          <button
            onClick={onAddSubscriptionClick}
            style={{
              padding: "8px 14px",
              borderRadius: 999,
              border: "none",
              background:
                "linear-gradient(135deg, #6366f1, #8b5cf6, #ec4899)",
              color: "white",
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
              boxShadow:
                "0 10px 25px rgba(88, 28, 135, 0.6)",
            }}
          >
            + Add Subscription
          </button>
        </div>

        {unusedSubs.length > 0 && (
          <div
            style={{
              padding: 12,
              borderRadius: 14,
              background:
                "linear-gradient(120deg, rgba(248,113,113,0.16), rgba(251,191,36,0.15))",
              border: "1px solid rgba(248,113,113,0.4)",
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              fontSize: 12,
            }}
          >
            <div
              style={{
                fontSize: 18,
              }}
            >
              ⚠️
            </div>
            <div>
              <div
                style={{
                  color: "white",
                  fontWeight: 500,
                  marginBottom: 2,
                }}
              >
                You have {unusedSubs.length} unused
                subscription{unusedSubs.length === 1 ? "" : "s"}.
              </div>
              <div
                style={{
                  color: "#e5e7eb",
                }}
              >
                Consider cancelling or pausing them to save around{" "}
                <span
                  style={{
                    color: "#fecaca",
                    fontWeight: 500,
                  }}
                >
                  {formatCurrency(potentialSavings, currencySymbol)}
                  /month
                </span>
                .
              </div>
            </div>
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gap: 12,
          }}
        >
          <div
            style={{
              background:
                "linear-gradient(145deg, #111827, #020617)",
              borderRadius: 16,
              padding: 14,
              border: "1px solid rgba(99,102,241,0.5)",
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: "#9ca3af",
              }}
            >
              Monthly Spend
            </div>
            <div
              style={{
                marginTop: 8,
                fontSize: 20,
                fontWeight: 600,
              }}
            >
              {formatCurrency(Math.round(totalMonthly), currencySymbol)}
            </div>
          </div>
          <div
            style={{
              background:
                "linear-gradient(145deg, #111827, #020617)",
              borderRadius: 16,
              padding: 14,
              border: "1px solid rgba(129,140,248,0.5)",
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: "#9ca3af",
              }}
            >
              Yearly Spend
            </div>
            <div
              style={{
                marginTop: 8,
                fontSize: 20,
                fontWeight: 600,
              }}
            >
              {formatCurrency(Math.round(totalYearly), currencySymbol)}
            </div>
          </div>
          <div
            style={{
              background:
                "linear-gradient(145deg, #111827, #020617)",
              borderRadius: 16,
              padding: 14,
              border: "1px solid rgba(56,189,248,0.35)",
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: "#9ca3af",
              }}
            >
              Active Subscriptions
            </div>
            <div
              style={{
                marginTop: 8,
                fontSize: 20,
                fontWeight: 600,
              }}
            >
              {activeCount}
            </div>
          </div>
          <div
            style={{
              background:
                "linear-gradient(145deg, #111827, #020617)",
              borderRadius: 16,
              padding: 14,
              border: "1px solid rgba(190,24,93,0.6)",
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: "#9ca3af",
              }}
            >
              Potential Savings / month
            </div>
            <div
              style={{
                marginTop: 8,
                fontSize: 20,
                fontWeight: 600,
                color: "#f9a8d4",
              }}
            >
              {formatCurrency(Math.round(potentialSavings), currencySymbol)}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.2fr) minmax(0, 0.8fr)",
            gap: 12,
          }}
        >
          <div
            style={{
              background: palette.cardBg,
              borderRadius: 16,
              padding: 16,
              border: `1px solid ${palette.cardBorder}`,
            }}
          >
            <div style={{ color: palette.pageText, fontWeight: 600, fontSize: 14 }}>
              Monthly Budget Goal
            </div>
            <div style={{ fontSize: 12, color: palette.muted, marginTop: 6 }}>
              Set a budget and track your monthly subscriptions against it.
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: 12,
                    color: "#e5e7eb",
                    marginBottom: 6,
                  }}
                >
                  Budget ({currencySymbol} / month)
                </div>
                <input
                  type="number"
                  min="0"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="8000"
                  style={{
                    width: "100%",
                    padding: "8px 10px",
                    borderRadius: 10,
                    border: `1px solid ${palette.inputBorder}`,
                    backgroundColor: palette.inputBg,
                    color: palette.pageText,
                    fontSize: 13,
                    outline: "none",
                  }}
                />
              </div>
            </div>

            <div style={{ marginTop: 12 }}>
              <div
                style={{
                  width: "100%",
                  height: 10,
                  borderRadius: 999,
                  background: "rgba(31,41,55,0.9)",
                  overflow: "hidden",
                  border: "1px solid rgba(148,163,184,0.15)",
                }}
              >
                <div
                  style={{
                    width: `${Math.min(100, Math.max(0, budgetPercent))}%`,
                    height: "100%",
                    background: budgetBarColor,
                  }}
                />
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontSize: 12,
                  color: "#e5e7eb",
                }}
              >
                {formatCurrency(Math.round(totalMonthly), currencySymbol)} of{" "}
                {formatCurrency(Math.round(budgetNumber || 0), currencySymbol)} used{" "}
                <span style={{ color: palette.muted }}>
                  ({budgetNumber ? `${budgetPercent}%` : "—"})
                </span>
              </div>
              {showBudgetAlerts && budgetNumber > 0 && totalMonthly > budgetNumber && (
                <div
                  style={{
                    marginTop: 6,
                    fontSize: 12,
                    color: "#fecaca",
                    fontWeight: 500,
                  }}
                >
                  ⚠️ You are{" "}
                  {formatCurrency(
                    Math.round(totalMonthly - budgetNumber),
                    currencySymbol
                  )}{" "}
                  over
                  your monthly budget!
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              background: "#0f1a0f",
              borderRadius: 16,
              padding: 16,
              border: "1px solid #10b98133",
              boxShadow: "0 12px 30px rgba(16,185,129,0.08)",
            }}
          >
            <div style={{ color: "white", fontWeight: 600, fontSize: 14 }}>
              Total Savings Calculator
            </div>
            <div style={{ fontSize: 12, color: "#bbf7d0", marginTop: 8 }}>
              💸 If you cancel all UNUSED subscriptions:
            </div>

            <div style={{ marginTop: 10, display: "flex", gap: 10 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: "#9ca3af" }}>
                  Monthly savings
                </div>
                <div
                  style={{
                    marginTop: 6,
                    fontSize: 18,
                    fontWeight: 700,
                    color: "#86efac",
                  }}
                >
                  {formatCurrency(Math.round(activeUnusedMonthly), currencySymbol)}/month
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: "#9ca3af" }}>
                  Yearly savings
                </div>
                <div
                  style={{
                    marginTop: 6,
                    fontSize: 18,
                    fontWeight: 700,
                    color: "#86efac",
                  }}
                >
                  {formatCurrency(
                    Math.round(activeUnusedMonthly * 12),
                    currencySymbol
                  )}/year
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: 10,
                fontSize: 12,
                color: "#e5e7eb",
              }}
            >
              Low usage subs cost you{" "}
              <span style={{ color: "#a7f3d0", fontWeight: 600 }}>
                {formatCurrency(Math.round(activeLowMonthly), currencySymbol)}/month
              </span>
              .
            </div>

            <button
              type="button"
              onClick={() => cancelAllUnused?.()}
              style={{
                marginTop: 12,
                width: "100%",
                padding: "8px 12px",
                borderRadius: 12,
                border: "none",
                cursor: "pointer",
                background: "linear-gradient(135deg, #10b981, #22c55e)",
                color: "#052e1a",
                fontWeight: 700,
                fontSize: 13,
              }}
            >
              Cancel All Unused
            </button>
          </div>
        </div>

        <AnnualSwitcher
          subscriptions={subscriptions}
          updateBillingCycle={updateBillingCycle}
          currencySymbol={currencySymbol}
          theme={theme}
        />

        <TierSuggester subscriptions={subscriptions} currencySymbol={currencySymbol} theme={theme} />

        <BundleDetector subscriptions={subscriptions} currencySymbol={currencySymbol} theme={theme} />

        <div>
          <button
            type="button"
            onClick={() => setShowWrapped((v) => !v)}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              padding: "10px 12px",
              borderRadius: 16,
              border: "1px solid rgba(99,102,241,0.25)",
              background:
                "linear-gradient(135deg, rgba(99,102,241,0.14), rgba(15,15,26,0.35))",
              color: "white",
              cursor: "pointer",
              fontWeight: 900,
              fontSize: 13,
            }}
          >
            <span>📊 Year in Review</span>
            <span style={{ color: "#c7d2fe" }}>{showWrapped ? "Hide" : "Show"}</span>
          </button>
          {showWrapped && (
            <div style={{ marginTop: 12 }}>
              <YearInReview
                subscriptions={subscriptions}
                totalMonthly={totalMonthly}
                categoryTotals={categoryTotals}
                unusedSubs={unusedSubs}
                potentialSavings={potentialSavings}
                currencySymbol={currencySymbol}
                theme={theme}
              />
            </div>
          )}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1.1fr)",
            gap: 12,
          }}
        >
          <SpendingChart subscriptions={subscriptions} currencySymbol={currencySymbol} theme={theme} />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <CategoryBreakdown
              categoryTotals={categoryTotals}
              totalMonthly={totalMonthly}
              currencySymbol={currencySymbol}
              theme={theme}
            />
            {showRenewalAlerts ? (
              <RenewalAlerts subscriptions={subscriptions} currencySymbol={currencySymbol} theme={theme} />
            ) : null}
          </div>
        </div>

        <div
          style={{
            marginTop: 4,
          }}
        >
          <div
            style={{
              marginBottom: 8,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              rowGap: 8,
            }}
          >
            <div
              style={{
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              Subscriptions
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  display: "flex",
                  background: palette.chipBg,
                  border: `1px solid ${palette.chipBorder}`,
                  borderRadius: 999,
                  padding: 4,
                  gap: 4,
                }}
              >
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  style={{
                    padding: "6px 10px",
                    borderRadius: 999,
                    border: "none",
                    cursor: "pointer",
                    background:
                      viewMode === "grid"
                        ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
                        : "transparent",
                    color: palette.chipText,
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                >
                  Grid View
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("calendar")}
                  style={{
                    padding: "6px 10px",
                    borderRadius: 999,
                    border: "none",
                    cursor: "pointer",
                    background:
                      viewMode === "calendar"
                        ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
                        : "transparent",
                    color: palette.chipText,
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                >
                  Calendar View
                </button>
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: palette.muted,
                }}
              >
                {visibleSubscriptions.length} shown
              </div>
            </div>
          </div>
          {viewMode === "calendar" ? (
            <SubscriptionCalendar
              subscriptions={visibleSubscriptions}
              currencySymbol={currencySymbol}
              theme={theme}
            />
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
                gap: 12,
              }}
            >
              {visibleSubscriptions.map((sub) => (
                <SubscriptionCard
                  key={sub.id}
                  subscription={sub}
                  onToggleActive={toggleActive}
                  onRemove={removeSubscription}
                  onEdit={handleEdit}
                  compact={isCompact}
                  currencySymbol={currencySymbol}
                  theme={theme}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

