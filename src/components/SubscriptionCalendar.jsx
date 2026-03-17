import React, { useMemo, useState } from "react";

const formatCurrency = (amount, currencySymbol) =>
  `${currencySymbol}${Number(amount || 0).toLocaleString("en-IN")}`;

const categoryColor = (category) => {
  const c = String(category || "").toLowerCase();
  if (c.includes("stream") || c.includes("entertain") || c.includes("video"))
    return "#6366f1"; // Streaming
  if (c.includes("music")) return "#ec4899";
  if (c.includes("product")) return "#f59e0b";
  if (c.includes("cloud")) return "#06b6d4";
  if (c.includes("educ")) return "#10b981";
  if (c.includes("pro") || c.includes("design")) return "#8b5cf6";
  if (c.includes("fit") || c.includes("health") || c.includes("gym"))
    return "#f97316";
  return "#6366f1";
};

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

const daysInMonth = (year, monthIndex) => new Date(year, monthIndex + 1, 0).getDate();

// Monday=0 ... Sunday=6
const mondayIndex = (jsDay) => (jsDay + 6) % 7;

export const SubscriptionCalendar = ({
  subscriptions,
  currencySymbol = "₹",
  theme = "dark",
}) => {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState(null); // { id, dateKey }

  const monthLabel = useMemo(() => {
    const d = new Date(viewYear, viewMonth, 1);
    return d.toLocaleString("en-IN", { month: "long", year: "numeric" });
  }, [viewYear, viewMonth]);

  const renewalsByDay = useMemo(() => {
    const map = {};
    (subscriptions || [])
      .filter((s) => s.isActive && s.nextRenewal)
      .forEach((s) => {
        const dt = new Date(s.nextRenewal);
        if (Number.isNaN(dt.getTime())) return;
        if (dt.getFullYear() !== viewYear || dt.getMonth() !== viewMonth) return;
        const day = dt.getDate();
        map[day] = map[day] || [];
        map[day].push(s);
      });
    return map;
  }, [subscriptions, viewYear, viewMonth]);

  const grid = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const leading = mondayIndex(first.getDay());
    const total = daysInMonth(viewYear, viewMonth);

    const cells = [];
    for (let i = 0; i < leading; i++) cells.push({ day: null });
    for (let d = 1; d <= total; d++) cells.push({ day: d });
    while (cells.length % 7 !== 0) cells.push({ day: null });
    return cells;
  }, [viewYear, viewMonth]);

  const gotoPrev = () => {
    setSelected(null);
    setViewMonth((m) => {
      if (m === 0) {
        setViewYear((y) => y - 1);
        return 11;
      }
      return m - 1;
    });
  };

  const gotoNext = () => {
    setSelected(null);
    setViewMonth((m) => {
      if (m === 11) {
        setViewYear((y) => y + 1);
        return 0;
      }
      return m + 1;
    });
  };

  const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <div
      style={{
        background: theme === "light" ? "#ffffff" : "#16162a",
        borderRadius: 16,
        padding: 16,
        border: theme === "light" ? "1px solid #e2e8f0" : "1px solid #2a2a4a",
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
        <button
          type="button"
          onClick={gotoPrev}
          style={{
            width: 34,
            height: 34,
            borderRadius: 12,
            border: "1px solid rgba(148,163,184,0.18)",
            background: "rgba(2,6,23,0.35)",
            color: "white",
            cursor: "pointer",
            fontWeight: 900,
          }}
        >
          ‹
        </button>
        <div style={{ color: "white", fontWeight: 900, fontSize: 14 }}>
          {monthLabel}
        </div>
        <button
          type="button"
          onClick={gotoNext}
          style={{
            width: 34,
            height: 34,
            borderRadius: 12,
            border: "1px solid rgba(148,163,184,0.18)",
            background: "rgba(2,6,23,0.35)",
            color: "white",
            cursor: "pointer",
            fontWeight: 900,
          }}
        >
          ›
        </button>
      </div>

      <div
        style={{
          marginTop: 12,
          display: "grid",
          gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
          gap: 8,
        }}
      >
        {weekDays.map((d) => (
          <div
            key={d}
            style={{
              fontSize: 11,
              color: theme === "light" ? "#64748b" : "#9ca3af",
              fontWeight: 800,
              textTransform: "uppercase",
              padding: "6px 6px",
            }}
          >
            {d}
          </div>
        ))}

        {grid.map((cell, idx) => {
          const day = cell.day;
          const isToday =
            day &&
            startOfDay(new Date()).getTime() ===
              startOfDay(new Date(viewYear, viewMonth, day)).getTime();
          const renewals = day ? renewalsByDay[day] || [] : [];

          return (
            <div
              key={idx}
              style={{
                position: "relative",
                minHeight: 86,
                borderRadius: 14,
                border: "1px solid rgba(148,163,184,0.12)",
                background: day ? "rgba(2,6,23,0.35)" : "transparent",
                padding: 8,
                opacity: day ? 1 : 0.35,
              }}
            >
              {day ? (
                <>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 12,
                        color: theme === "light" ? "#0f172a" : "white",
                        fontWeight: 900,
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <span>{day}</span>
                      {renewals.length > 0 && (
                        <span
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: "50%",
                            background: categoryColor(renewals[0]?.category),
                            boxShadow: `0 0 0 3px ${categoryColor(
                              renewals[0]?.category
                            )}22`,
                          }}
                        />
                      )}
                    </div>
                    {isToday && (
                      <div
                        style={{
                          fontSize: 10,
                          padding: "2px 6px",
                          borderRadius: 999,
                          background:
                            "linear-gradient(135deg, rgba(99,102,241,0.35), rgba(139,92,246,0.25))",
                          border: "1px solid rgba(99,102,241,0.45)",
                          color: "#c7d2fe",
                          fontWeight: 800,
                        }}
                      >
                        Today
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      marginTop: 8,
                      display: "flex",
                      flexDirection: "column",
                      gap: 6,
                    }}
                  >
                    {renewals.slice(0, 3).map((s) => {
                      const color = categoryColor(s.category);
                      const key = `${viewYear}-${viewMonth}-${day}-${s.id}`;
                      const open = selected?.id === s.id && selected?.dateKey === key;

                      return (
                        <div key={key} style={{ position: "relative" }}>
                          <button
                            type="button"
                            onClick={() =>
                              setSelected((prev) =>
                                prev?.id === s.id && prev?.dateKey === key
                                  ? null
                                  : { id: s.id, dateKey: key }
                              )
                            }
                            style={{
                              width: "100%",
                              textAlign: "left",
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              padding: "5px 8px",
                              borderRadius: 999,
                              border: `1px solid ${color}33`,
                              background: `${color}1a`,
                              color: "white",
                              cursor: "pointer",
                              fontSize: 11,
                              fontWeight: 800,
                              overflow: "hidden",
                              whiteSpace: "nowrap",
                              textOverflow: "ellipsis",
                            }}
                            title={`${s.name}`}
                          >
                            <span style={{ fontSize: 13 }}>{s.emoji}</span>
                            <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                              {s.name}
                            </span>
                          </button>

                          {open && (
                            <div
                              style={{
                                position: "absolute",
                                left: 0,
                                top: "calc(100% + 6px)",
                                zIndex: 10,
                                width: 220,
                                background: theme === "light" ? "#0f172a" : "#0b1020",
                                borderRadius: 14,
                                border: "1px solid rgba(148,163,184,0.25)",
                                padding: 10,
                                boxShadow: "0 18px 30px rgba(0,0,0,0.45)",
                              }}
                            >
                              <div style={{ color: "white", fontWeight: 900, fontSize: 12 }}>
                                {s.emoji} {s.name}
                              </div>
                              <div style={{ marginTop: 6, fontSize: 12, color: "#9ca3af" }}>
                                Cost:{" "}
                                <span style={{ color: "#e5e7eb", fontWeight: 800 }}>
                                  {formatCurrency(s.cost, currencySymbol)}
                                </span>{" "}
                                / {s.billingCycle === "monthly" ? "month" : "year"}
                              </div>
                              <div style={{ marginTop: 6, fontSize: 11, color: "#c7d2fe" }}>
                                Category: {s.category}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {renewals.length > 3 && (
                      <div style={{ fontSize: 11, color: "#9ca3af", fontWeight: 800 }}>
                        +{renewals.length - 3} more
                      </div>
                    )}
                  </div>
                </>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

