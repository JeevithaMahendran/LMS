import React, { useState, useRef, useEffect } from "react";
import { theme } from "../../styles/theme";
import { Avatar, Badge } from "../common";
import { useApp } from "../../context/AppContext";

// ─── TOPBAR COMPONENT ─────────────────────────────────────────────────────────
const TopBar = ({ title }) => {
  const {
    user,
    notifications,
    markNotificationRead,
    markAllRead,
    unreadCount,
  } = useApp();
  const [showNotif, setShowNotif] = useState(false);
  const panelRef = useRef(null);

  const notifIcons = {
    assignment: "📂",
    quiz: "📝",
    live: "🎥",
    forum: "💬",
    certificate: "🏆",
  };

  // Close panel on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target))
        setShowNotif(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <header
      style={{
        height: 64,
        background: theme.bgCard,
        borderBottom: `1px solid ${theme.border}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 28px",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      {/* Title */}
      <h1
        style={{
          fontFamily: theme.fontDisplay,
          fontSize: 18,
          fontWeight: 700,
          color: theme.text,
        }}
      >
        {title}
      </h1>

      {/* Right controls */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {/* Notification Bell */}
        <div style={{ position: "relative" }} ref={panelRef}>
          <button
            onClick={() => setShowNotif((v) => !v)}
            style={{
              background: showNotif ? `${theme.accent}22` : theme.bgElevated,
              border: `1px solid ${showNotif ? theme.accent + "44" : theme.border}`,
              borderRadius: 10,
              padding: "8px 12px",
              color: theme.text,
              fontSize: 18,
              cursor: "pointer",
              position: "relative",
              transition: theme.transition,
            }}
          >
            🔔
            {unreadCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: -4,
                  right: -4,
                  background: theme.accentAlt,
                  color: "#fff",
                  borderRadius: "50%",
                  width: 18,
                  height: 18,
                  fontSize: 10,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {showNotif && (
            <div
              className="fade-in"
              style={{
                position: "absolute",
                top: 52,
                right: 0,
                width: 340,
                background: theme.bgCard,
                border: `1px solid ${theme.border}`,
                borderRadius: 16,
                overflow: "hidden",
                boxShadow: theme.shadowLg,
                zIndex: 200,
              }}
            >
              <div
                style={{
                  padding: "14px 18px",
                  borderBottom: `1px solid ${theme.border}`,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontWeight: 700, fontSize: 15 }}>
                  Notifications
                </span>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  {unreadCount > 0 && (
                    <Badge color={theme.accentAlt}>{unreadCount} new</Badge>
                  )}
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      style={{
                        fontSize: 12,
                        color: theme.accent,
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                      }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>
              </div>

              <div style={{ maxHeight: 360, overflowY: "auto" }}>
                {notifications.length === 0 ? (
                  <div
                    style={{
                      padding: "32px 18px",
                      textAlign: "center",
                      color: theme.textMuted,
                      fontSize: 14,
                    }}
                  >
                    🎉 All caught up!
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      style={{
                        padding: "14px 18px",
                        borderBottom: `1px solid ${theme.border}`,
                        background: n.read
                          ? "transparent"
                          : `${theme.accent}08`,
                        display: "flex",
                        gap: 12,
                        alignItems: "flex-start",
                        cursor: "pointer",
                        transition: theme.transition,
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = theme.bgElevated)
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = n.read
                          ? "transparent"
                          : `${theme.accent}08`)
                      }
                    >
                      <span style={{ fontSize: 20, flexShrink: 0 }}>
                        {notifIcons[n.type] || "🔔"}
                      </span>
                      <div style={{ flex: 1 }}>
                        <p
                          style={{
                            fontSize: 13,
                            color: theme.text,
                            lineHeight: 1.5,
                          }}
                        >
                          {n.text}
                        </p>
                        <p
                          style={{
                            fontSize: 11,
                            color: theme.textMuted,
                            marginTop: 3,
                          }}
                        >
                          {n.time}
                        </p>
                      </div>
                      {!n.read && (
                        <div
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            background: theme.accent,
                            flexShrink: 0,
                            marginTop: 4,
                          }}
                        />
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Avatar */}
        <Avatar initials={user.avatar} size={36} />
      </div>
    </header>
  );
};

export default TopBar;
