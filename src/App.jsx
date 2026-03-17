import React, { useEffect, useMemo, useState } from "react";
import { Dashboard } from "./components/Dashboard";
import { AddSubscriptionModal } from "./components/AddSubscriptionModal";
import { useSubscriptions } from "./hooks/useSubscriptions";
import { LoginPage } from "./components/LoginPage";
import { RegisterPage } from "./components/RegisterPage";
import { ProfileModal } from "./components/ProfileModal";
import { SettingsModal } from "./components/SettingsModal";

const initialsFromName = (name) => {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "SS";
  const first = parts[0]?.[0] || "";
  const second = parts.length > 1 ? parts[1]?.[0] : parts[0]?.[1] || "";
  return (first + second).toUpperCase() || "SS";
};

const truncate = (s, max) => {
  const v = String(s || "");
  if (v.length <= max) return v;
  return `${v.slice(0, max - 1)}…`;
};

export const App = () => {
  const [currentPage, setCurrentPage] = useState("login"); // 'login' | 'register' | 'dashboard'
  const [isAuthed, setIsAuthed] = useState(false);
  const [user, setUser] = useState({ name: "My Account", email: "", phone: "" });

  const [theme, setTheme] = useState("dark"); // 'dark' | 'light'
  const [currency, setCurrency] = useState("₹");
  const [settings, setSettings] = useState({
    renewalReminders: true,
    budgetAlerts: true,
    weeklySummary: false,
    showInactive: true,
    compactView: false,
  });

  const [toast, setToast] = useState(null); // { message: string } | null

  const [showModal, setShowModal] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState(null);

  const [profileOpen, setProfileOpen] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const {
    subscriptions,
    clearAllSubscriptions,
    addSubscription,
    updateSubscription,
    removeSubscription,
    toggleActive,
    cancelAllUnused,
    updateBillingCycle,
    totalMonthly,
    totalYearly,
    unusedSubs,
    potentialSavings,
    categoryTotals,
  } = useSubscriptions();

  const showToast = (message) => {
    setToast({ message: String(message || "") });
    window.setTimeout(() => setToast(null), 2000);
  };

  const palette = useMemo(() => {
    if (theme === "light") {
      return {
        bg: "#f1f5f9",
        text: "#1e293b",
        muted: "#64748b",
        navBg:
          "linear-gradient(90deg, rgba(241,245,249,0.92), rgba(241,245,249,0.88))",
        navBorder: "1px solid rgba(148,163,184,0.45)",
        dropdownBg: "#ffffff",
        dropdownBorder: "1px solid rgba(148,163,184,0.55)",
        dropdownHover: "#e2e8f0",
      };
    }
    return {
      bg: "#0f0f1a",
      text: "white",
      muted: "#9ca3af",
      navBg:
        "linear-gradient(90deg, rgba(15,23,42,0.95), rgba(15,23,42,0.92))",
      navBorder: "1px solid rgba(55,65,81,0.9)",
      dropdownBg: "#1e1e3a",
      dropdownBorder: "1px solid #2a2a4a",
      dropdownHover: "#2a2a4a",
    };
  }, [theme]);

  useEffect(() => {
    try {
      const authed = window.localStorage.getItem("subsense_auth") === "true";
      setIsAuthed(authed);
      setCurrentPage(authed ? "dashboard" : "login");
    } catch (e) {
      setIsAuthed(false);
      setCurrentPage("login");
    }
    try {
      const t = window.localStorage.getItem("subsense_theme") || "dark";
      setTheme(t === "light" ? "light" : "dark");
    } catch (e) {
      setTheme("dark");
    }
    try {
      const c = window.localStorage.getItem("subsense_currency") || "₹";
      setCurrency(c || "₹");
    } catch (e) {
      setCurrency("₹");
    }
    try {
      const raw = window.localStorage.getItem("subsense_settings");
      const parsed = raw ? JSON.parse(raw) : null;
      setSettings({
        renewalReminders: true,
        budgetAlerts: true,
        weeklySummary: false,
        showInactive: true,
        compactView: false,
        ...(parsed || {}),
      });
    } catch (e) {
      setSettings({
        renewalReminders: true,
        budgetAlerts: true,
        weeklySummary: false,
        showInactive: true,
        compactView: false,
      });
    }
  }, []);

  useEffect(() => {
    if (!isAuthed) return;
    try {
      const stored = window.localStorage.getItem("subsense_user");
      if (stored) {
        const u = JSON.parse(stored);
        setUser({
          name: u?.name || "My Account",
          email: u?.email || "",
          phone: u?.phone || "",
        });
      }
    } catch (e) {
      // ignore
    }
  }, [isAuthed, showProfileModal]);

  const handleOpenAddModal = () => {
    setEditingSubscription(null);
    setShowModal(true);
  };
  const handleCloseAddModal = () => {
    setShowModal(false);
    setEditingSubscription(null);
  };

  const handleEditSubscription = (sub) => {
    setEditingSubscription(sub);
    setShowModal(true);
  };

  const handleSaveSubscription = (sub) => {
    if (editingSubscription?.id) {
      updateSubscription(editingSubscription.id, sub);
    } else {
      addSubscription(sub);
    }
  };

  const handleLogin = () => {
    setIsAuthed(true);
    setCurrentPage("dashboard");
    try {
      const stored = window.localStorage.getItem("subsense_user");
      if (stored) {
        const u = JSON.parse(stored);
        setUser({
          name: u?.name || "My Account",
          email: u?.email || "",
          phone: u?.phone || "",
        });
      }
    } catch (e) {
      // ignore
    }
  };

  const handleLogout = () => {
    const ok = window.confirm("Are you sure you want to logout?");
    if (!ok) return;
    try {
      window.localStorage.removeItem("subsense_auth");
    } catch (e) {
      // ignore
    }
    setProfileOpen(false);
    setShowProfileModal(false);
    setShowSettingsModal(false);
    setShowModal(false);
    setEditingSubscription(null);
    setIsAuthed(false);
    setCurrentPage("login");
  };

  if (currentPage === "login") {
    return (
      <LoginPage
        onSignUp={() => setCurrentPage("register")}
        onLoginSuccess={handleLogin}
      />
    );
  }

  if (currentPage === "register") {
    return (
      <RegisterPage
        onLogin={() => setCurrentPage("login")}
        onRegisterSuccess={handleLogin}
      />
    );
  }

  // dashboard page below

  const avatarInitials = initialsFromName(user?.name);
  const emailDisplay = truncate(user?.email, 20);

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: theme === "light" ? "#f1f5f9" : "#0f0f1a",
        color: theme === "light" ? "#1e293b" : "#ffffff",
      }}
    >
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          backdropFilter: "blur(18px)",
          background: palette.navBg,
          borderBottom: palette.navBorder,
        }}
      >
        <div
          style={{
            maxWidth: 1120,
            margin: "0 auto",
            padding: "10px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 999,
                background:
                  "radial-gradient(circle at 30% 20%, #a855f7, #6366f1, #0ea5e9)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 0 25px rgba(129,140,248,0.7)",
              }}
            >
              <span style={{ fontSize: 18 }}>📡</span>
            </div>
            <div>
              <div
                style={{
                  fontWeight: 700,
                  letterSpacing: "0.03em",
                  fontSize: 16,
                }}
              >
                SubSense
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: palette.muted,
                }}
              >
                Subscription radar for your wallet
              </div>
            </div>
          </div>
          <div style={{ position: "relative" }}>
            <div
              onClick={() => setProfileOpen((v) => !v)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                cursor: "pointer",
                userSelect: "none",
                padding: "6px 8px",
                borderRadius: 12,
                border: profileOpen
                  ? "1px solid rgba(148,163,184,0.25)"
                  : "1px solid rgba(148,163,184,0.14)",
                background: profileOpen
                  ? "rgba(2,6,23,0.35)"
                  : "transparent",
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontWeight: 800,
                  letterSpacing: "0.06em",
                  boxShadow: "0 10px 25px rgba(88, 28, 135, 0.35)",
                }}
              >
                {avatarInitials}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ lineHeight: 1.1 }}>
                  <div
                    style={{
                      color: "white",
                      fontWeight: 600,
                      fontSize: "0.9rem",
                    }}
                  >
                    {user?.name || "My Account"}
                  </div>
                  <div
                    style={{
                      color: palette.muted,
                      fontSize: "0.75rem",
                      marginTop: 4,
                    }}
                  >
                    {emailDisplay || "Free Plan"}
                  </div>
                </div>
                <div
                  style={{
                    color: palette.muted,
                    fontSize: 14,
                    marginTop: -2,
                  }}
                >
                  ▾
                </div>
              </div>
            </div>

            {profileOpen && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: 50,
                  background: palette.dropdownBg,
                  border: palette.dropdownBorder,
                  borderRadius: 10,
                  padding: "0.5rem",
                  minWidth: 220,
                  boxShadow: "0 18px 30px rgba(0,0,0,0.45)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "0.5rem 0.75rem",
                    borderRadius: 8,
                  }}
                >
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "white",
                      fontWeight: 900,
                      letterSpacing: "0.06em",
                      flexShrink: 0,
                    }}
                  >
                    {avatarInitials}
                  </div>
                  <div style={{ lineHeight: 1.15 }}>
                    <div style={{ color: palette.text, fontWeight: 900, fontSize: 13 }}>
                      {user?.name || "My Account"}
                    </div>
                    <div style={{ color: palette.muted, fontSize: 12, marginTop: 4 }}>
                      {emailDisplay || "—"}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    height: 1,
                    background: theme === "light" ? "rgba(148,163,184,0.35)" : "#2a2a4a",
                    margin: "8px 0",
                  }}
                />

                {[
                  {
                    key: "profile",
                    label: "👤 Profile",
                    onClick: () => {
                      setProfileOpen(false);
                      setShowProfileModal(true);
                    },
                  },
                  {
                    key: "settings",
                    label: "⚙️ Settings",
                    onClick: () => {
                      setProfileOpen(false);
                      setShowSettingsModal(true);
                    },
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    onMouseEnter={() => setHoveredItem(item.key)}
                    onMouseLeave={() => setHoveredItem(null)}
                    onClick={item.onClick}
                    style={{
                      padding: "0.5rem 1rem",
                      borderRadius: 6,
                      cursor: "pointer",
                      color: palette.text,
                      fontSize: 13,
                      fontWeight: 700,
                      background:
                        hoveredItem === item.key ? palette.dropdownHover : "transparent",
                    }}
                  >
                    {item.label}
                  </div>
                ))}

                <div
                  style={{
                    height: 1,
                    background: theme === "light" ? "rgba(148,163,184,0.35)" : "#2a2a4a",
                    margin: "8px 0",
                  }}
                />

                <div
                  onMouseEnter={() => setHoveredItem("logout")}
                  onMouseLeave={() => setHoveredItem(null)}
                  onClick={handleLogout}
                  style={{
                    padding: "0.5rem 1rem",
                    borderRadius: 6,
                    cursor: "pointer",
                    color: palette.text,
                    fontSize: 13,
                    fontWeight: 800,
                    background:
                      hoveredItem === "logout" ? palette.dropdownHover : "transparent",
                  }}
                >
                  🚪 Logout
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <Dashboard
        subscriptions={subscriptions}
        removeSubscription={removeSubscription}
        toggleActive={toggleActive}
        updateSubscription={updateSubscription}
        cancelAllUnused={cancelAllUnused}
        updateBillingCycle={updateBillingCycle}
        totalMonthly={totalMonthly}
        totalYearly={totalYearly}
        unusedSubs={unusedSubs}
        potentialSavings={potentialSavings}
        categoryTotals={categoryTotals}
        onAddSubscriptionClick={handleOpenAddModal}
        onEditSubscriptionClick={handleEditSubscription}
        theme={theme}
        currencySymbol={currency || "₹"}
        showRenewalAlerts={Boolean(settings?.renewalReminders)}
        showBudgetAlerts={Boolean(settings?.budgetAlerts)}
        showInactive={Boolean(settings?.showInactive)}
        isCompact={Boolean(settings?.compactView)}
      />
      {showModal && (
        <AddSubscriptionModal
          onClose={handleCloseAddModal}
          onSave={handleSaveSubscription}
          initialSubscription={editingSubscription}
        />
      )}

      <ProfileModal isOpen={showProfileModal} onClose={() => setShowProfileModal(false)} />
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        theme={theme}
        onThemeChange={setTheme}
        settings={settings}
        onSettingsChange={setSettings}
        currency={currency || "₹"}
        onCurrencyChange={setCurrency}
        onClearAllSubscriptions={clearAllSubscriptions}
        onShowToast={showToast}
      />

      {toast?.message ? (
        <div
          style={{
            position: "fixed",
            left: "50%",
            bottom: 18,
            transform: "translateX(-50%)",
            background: theme === "light" ? "#111827" : "rgba(17,24,39,0.92)",
            color: "white",
            padding: "10px 14px",
            borderRadius: 12,
            border:
              theme === "light"
                ? "1px solid rgba(148,163,184,0.55)"
                : "1px solid rgba(148,163,184,0.18)",
            boxShadow: "0 20px 35px rgba(0,0,0,0.35)",
            fontWeight: 800,
            fontSize: 13,
            zIndex: 90,
          }}
        >
          {toast.message}
        </div>
      ) : null}
    </div>
  );
};

export default App;
