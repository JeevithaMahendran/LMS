import React from "react";
import { theme } from "../../styles/theme";
import { useApp } from "../../context/AppContext";

const ProtectedRoute = ({ children, allowedRoles = [], fallback = null }) => {
  const { user } = useApp();
  if (!user) {
    return <Navigate to="/login" />;
  }
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "60vh",
          gap: 16,
        }}
      >
        <span style={{ fontSize: 64 }}>🔒</span>
        <h2 style={{ fontFamily: theme.fontDisplay, color: theme.text }}>
          Access Denied
        </h2>
        <p style={{ color: theme.textMuted }}>
          This page is only for: {allowedRoles.join(", ")}
        </p>
      </div>
    );
  }
  return children;
};
export default ProtectedRoute;
