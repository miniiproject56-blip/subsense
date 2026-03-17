import React, { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

const formatCurrency = (amount, currencySymbol) =>
  `${currencySymbol}${Number(amount || 0).toLocaleString("en-IN")}`;

export const SpendingChart = ({ subscriptions, currencySymbol = "₹", theme = "dark" }) => {
  const data = useMemo(() => {
    const now = new Date();

    const totalMonthly = subscriptions.reduce((acc, sub) => {
      if (!sub.isActive) return acc;
      const monthly =
        sub.billingCycle === "monthly" ? sub.cost : sub.cost / 12;
      return acc + monthly;
    }, 0);

    const points = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = date.toLocaleString("en-IN", { month: "short" });

      const factor = 0.9 + (i / 10) * 0.1;
      points.push({
        month: label,
        spending: Math.round(totalMonthly * factor),
      });
    }
    return points;
  }, [subscriptions]);

  return (
    <div
      style={{
        background: theme === "light" ? "#ffffff" : "#141427",
        borderRadius: 16,
        padding: 16,
        border: theme === "light" ? "1px solid #e2e8f0" : "1px solid rgba(148, 163, 184, 0.2)",
        height: 260,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <div
          style={{
            color: theme === "light" ? "#0f172a" : "white",
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          Spending Trend
        </div>
        <div
          style={{
            fontSize: 11,
            color: theme === "light" ? "#64748b" : "#9ca3af",
          }}
        >
          Last 6 months (approx.)
        </div>
      </div>
      <div style={{ width: "100%", height: "calc(100% - 36px)" }}>
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid
              stroke="rgba(31,41,55,0.8)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="month"
              stroke="#6b7280"
              tick={{ fontSize: 11, fill: theme === "light" ? "#64748b" : "#9ca3af" }}
              axisLine={{ stroke: "#374151" }}
            />
            <YAxis
              stroke="#6b7280"
              tick={{ fontSize: 11, fill: theme === "light" ? "#64748b" : "#9ca3af" }}
              axisLine={{ stroke: "#374151" }}
              tickFormatter={(v) => `${currencySymbol}${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip
              cursor={{ stroke: "rgba(156,163,175,0.3)", strokeWidth: 1 }}
              contentStyle={{
                backgroundColor: theme === "light" ? "#0f172a" : "#020617",
                borderRadius: 10,
                border: "1px solid rgba(148,163,184,0.4)",
                padding: 8,
                fontSize: 11,
                color: "white",
              }}
              formatter={(value) => [formatCurrency(value, currencySymbol), "Spending"]}
              labelStyle={{ color: theme === "light" ? "#cbd5e1" : "#9ca3af", marginBottom: 4 }}
            />
            <Line
              type="monotone"
              dataKey="spending"
              stroke="#6366f1"
              strokeWidth={2.4}
              dot={{
                r: 3,
                fill: "#a5b4fc",
                strokeWidth: 0,
              }}
              activeDot={{
                r: 5,
                fill: "#4f46e5",
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

