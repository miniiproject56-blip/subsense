import React, { useEffect, useMemo, useState } from "react";

export const AddSubscriptionModal = ({
  onClose,
  onSave,
  initialSubscription,
}) => {
  const isEditMode = useMemo(() => {
    return Boolean(initialSubscription && initialSubscription.id !== undefined);
  }, [initialSubscription]);

  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("✨");
  const [cost, setCost] = useState("");
  const [category, setCategory] = useState("Entertainment");
  const [billingCycle, setBillingCycle] = useState("monthly");
  const [nextRenewal, setNextRenewal] = useState("");
  const [usageLevel, setUsageLevel] = useState("medium");

  useEffect(() => {
    if (initialSubscription) {
      setName(initialSubscription.name ?? "");
      setEmoji(initialSubscription.emoji ?? "✨");
      setCost(
        initialSubscription.cost !== undefined
          ? String(initialSubscription.cost)
          : ""
      );
      setCategory(initialSubscription.category ?? "Entertainment");
      setBillingCycle(initialSubscription.billingCycle ?? "monthly");
      setNextRenewal(initialSubscription.nextRenewal ?? "");
      setUsageLevel(initialSubscription.usageLevel ?? "medium");
    } else {
      setName("");
      setEmoji("✨");
      setCost("");
      setCategory("Entertainment");
      setBillingCycle("monthly");
      setNextRenewal("");
      setUsageLevel("medium");
    }
  }, [initialSubscription]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleSave = () => {
    if (!name.trim() || !cost.toString().trim() || !nextRenewal.trim()) {
      alert("Please fill all required fields");
      return;
    }

    const parsedCost = parseFloat(cost);
    if (Number.isNaN(parsedCost) || parsedCost <= 0) {
      alert("Please fill all required fields");
      return;
    }

    onSave({
      id: isEditMode ? initialSubscription.id : Date.now().toString(),
      name: name.trim(),
      emoji: (emoji || "✨").slice(0, 2),
      cost: parsedCost,
      category,
      billingCycle,
      nextRenewal,
      usageLevel,
      isActive: isEditMode ? Boolean(initialSubscription.isActive) : true,
    });
    onClose();
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15,23,42,0.75)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
        }}
        onClick={onClose}
      />
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 440,
          background:
            "linear-gradient(145deg, #020617, #020617, #111827)",
          borderRadius: 20,
          padding: 20,
          border: "1px solid rgba(148,163,184,0.35)",
          boxShadow:
            "0 25px 40px rgba(15,23,42,0.7), 0 0 0 1px rgba(15,23,42,0.9)",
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
          <div>
            <div
              style={{
                color: "white",
                fontWeight: 600,
                fontSize: 16,
              }}
            >
              {isEditMode ? "Edit Subscription" : "Add Subscription"}
            </div>
            <div
              style={{
                fontSize: 12,
                color: "#9ca3af",
                marginTop: 4,
              }}
            >
              {isEditMode
                ? "Update details for this subscription."
                : "Track a new recurring expense in SubSense."}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "transparent",
              border: "none",
              color: "#9ca3af",
              fontSize: 18,
              cursor: "pointer",
            }}
          >
            ×
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSave();
          }}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 10,
            }}
          >
            <div style={{ flex: 1 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  color: "#e5e7eb",
                  marginBottom: 4,
                }}
              >
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Netflix"
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  borderRadius: 10,
                  border: "1px solid rgba(55,65,81,0.9)",
                  backgroundColor: "#020617",
                  color: "white",
                  fontSize: 13,
                  outline: "none",
                }}
              />
            </div>
            <div
              style={{
                width: 80,
              }}
            >
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  color: "#e5e7eb",
                  marginBottom: 4,
                }}
              >
                Emoji
              </label>
              <input
                type="text"
                value={emoji}
                onChange={(e) =>
                  setEmoji(e.target.value.slice(0, 2))
                }
                placeholder="✨"
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  borderRadius: 10,
                  border: "1px solid rgba(55,65,81,0.9)",
                  backgroundColor: "#020617",
                  color: "white",
                  fontSize: 18,
                  textAlign: "center",
                  outline: "none",
                }}
              />
            </div>
          </div>

          <div
            style={{
              display: "flex",
              gap: 10,
            }}
          >
            <div style={{ flex: 1 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  color: "#e5e7eb",
                  marginBottom: 4,
                }}
              >
                Cost (₹)
              </label>
              <input
                type="number"
                min="1"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                placeholder="499"
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  borderRadius: 10,
                  border: "1px solid rgba(55,65,81,0.9)",
                  backgroundColor: "#020617",
                  color: "white",
                  fontSize: 13,
                  outline: "none",
                  MozAppearance: "textfield",
                }}
              />
            </div>
            <div style={{ width: 140 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  color: "#e5e7eb",
                  marginBottom: 4,
                }}
              >
                Billing Cycle
              </label>
              <select
                value={billingCycle}
                onChange={(e) => setBillingCycle(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  borderRadius: 10,
                  border: "1px solid rgba(55,65,81,0.9)",
                  backgroundColor: "#020617",
                  color: "white",
                  fontSize: 13,
                  outline: "none",
                  appearance: "none",
                  WebkitAppearance: "none",
                }}
              >
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              gap: 10,
            }}
          >
            <div style={{ flex: 1 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  color: "#e5e7eb",
                  marginBottom: 4,
                }}
              >
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  borderRadius: 10,
                  border: "1px solid rgba(55,65,81,0.9)",
                  backgroundColor: "#020617",
                  color: "white",
                  fontSize: 13,
                  outline: "none",
                  appearance: "none",
                  WebkitAppearance: "none",
                }}
              >
                <option>Entertainment</option>
                <option>Music</option>
                <option>Productivity</option>
                <option>Design</option>
                <option>Health</option>
                <option>Gaming</option>
                <option>News</option>
                <option>Utilities</option>
                <option>Education</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  color: "#e5e7eb",
                  marginBottom: 4,
                }}
              >
                Next Renewal
              </label>
              <input
                type="date"
                value={nextRenewal}
                onChange={(e) => setNextRenewal(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  borderRadius: 10,
                  border: "1px solid rgba(55,65,81,0.9)",
                  backgroundColor: "#020617",
                  color: "white",
                  fontSize: 13,
                  outline: "none",
                }}
              />
            </div>
          </div>

          <div>
            <label
              style={{
                display: "block",
                fontSize: 12,
                color: "#e5e7eb",
                marginBottom: 4,
              }}
            >
              Usage Level
            </label>
            <select
              value={usageLevel}
              onChange={(e) => setUsageLevel(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 10px",
                borderRadius: 10,
                border: "1px solid rgba(55,65,81,0.9)",
                backgroundColor: "#020617",
                color: "white",
                fontSize: 13,
                outline: "none",
                appearance: "none",
                WebkitAppearance: "none",
              }}
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
              <option value="unused">Unused</option>
            </select>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 8,
              marginTop: 8,
            }}
          >
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: "7px 12px",
                borderRadius: 999,
                border: "1px solid rgba(55,65,81,0.9)",
                backgroundColor: "transparent",
                color: "#e5e7eb",
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              style={{
                padding: "7px 16px",
                borderRadius: 999,
                border: "none",
                background:
                  "linear-gradient(135deg, #6366f1, #8b5cf6, #ec4899)",
                color: "white",
                fontSize: 13,
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              {isEditMode ? "Update" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

