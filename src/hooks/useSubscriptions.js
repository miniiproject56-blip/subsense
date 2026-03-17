import { useEffect, useMemo, useState } from "react";
import { sampleSubscriptions } from "../data/sampleData";

const STORAGE_KEY = "subsense_subscriptions_v1";

const normalizeToMonthly = (sub) => {
  if (sub.billingCycle === "monthly") {
    return sub.cost;
  }
  return sub.cost / 12;
};

const normalizeToYearly = (sub) => {
  if (sub.billingCycle === "yearly") {
    return sub.cost;
  }
  return sub.cost * 12;
};

export const useSubscriptions = () => {
  const [subscriptions, setSubscriptions] = useState(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      // ignore
    }
    return sampleSubscriptions;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(subscriptions));
    } catch (e) {
      // ignore
    }
  }, [subscriptions]);

  const clearAllSubscriptions = () => {
    setSubscriptions([]);
    try {
      window.localStorage.setItem("subsense_subs", "[]");
    } catch (e) {
      // ignore
    }
  };

  const resetToSampleData = () => {
    setSubscriptions(sampleSubscriptions);
  };

  const addSubscription = (sub) => {
    setSubscriptions((prev) => {
      const nextId = (sub?.id ?? Date.now().toString()).toString();
      const newSub = {
        id: nextId,
        isActive: true,
        ...sub,
      };
      return [...prev, newSub];
    });
  };

  const updateSubscription = (id, updatedData) => {
    setSubscriptions((prev) =>
      prev.map((s) =>
        String(s.id) === String(id) ? { ...s, ...updatedData, id } : s
      )
    );
  };

  const removeSubscription = (id) => {
    setSubscriptions((prev) =>
      prev.filter((s) => String(s.id) !== String(id))
    );
  };

  const toggleActive = (id) => {
    setSubscriptions((prev) =>
      prev.map((s) =>
        String(s.id) === String(id)
          ? {
              ...s,
              isActive: !s.isActive,
            }
          : s
      )
    );
  };

  const cancelAllUnused = () => {
    setSubscriptions((prev) =>
      prev.map((s) =>
        s.usageLevel === "unused" ? { ...s, isActive: false } : s
      )
    );
  };

  const updateBillingCycle = (id, cycle) => {
    setSubscriptions((prev) =>
      prev.map((s) => {
        if (String(s.id) !== String(id)) return s;
        if (s.billingCycle === cycle) return s;

        const currentMonthly = normalizeToMonthly(s);
        if (cycle === "yearly") {
          return {
            ...s,
            billingCycle: "yearly",
            cost: Math.round(currentMonthly * 10),
          };
        }

        return {
          ...s,
          billingCycle: "monthly",
          cost: Math.round(s.cost / 10),
        };
      })
    );
  };

  const stats = useMemo(() => {
    if (subscriptions.length === 0) {
      return {
        totalMonthly: 0,
        totalYearly: 0,
        unusedSubs: [],
        potentialSavings: 0,
        categoryTotals: {},
      };
    }

    let totalMonthly = 0;
    let totalYearly = 0;
    const categoryTotals = {};
    const unusedSubs = [];

    subscriptions.forEach((sub) => {
      if (sub.isActive) {
        const monthly = normalizeToMonthly(sub);
        const yearly = normalizeToYearly(sub);
        totalMonthly += monthly;
        totalYearly += yearly;

        if (!categoryTotals[sub.category]) {
          categoryTotals[sub.category] = 0;
        }
        categoryTotals[sub.category] += monthly;
      }

      if (sub.usageLevel === "unused") {
        unusedSubs.push(sub);
      }
    });

    const potentialSavings = unusedSubs.reduce((acc, sub) => {
      return acc + normalizeToMonthly(sub);
    }, 0);

    return {
      totalMonthly,
      totalYearly,
      unusedSubs,
      potentialSavings,
      categoryTotals,
    };
  }, [subscriptions]);

  return {
    subscriptions,
    clearAllSubscriptions,
    resetToSampleData,
    addSubscription,
    updateSubscription,
    removeSubscription,
    toggleActive,
    cancelAllUnused,
    updateBillingCycle,
    ...stats,
  };
};

