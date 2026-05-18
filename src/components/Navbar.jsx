import { useAuth } from "../context/AuthContext";
import { useLocation } from "react-router-dom";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/patients": "Patient Management",
  "/appointments": "Appointments",
  "/prescriptions": "Prescriptions",
  "/users": "User Management",
  "/ai-checker": "AI Symptom Checker",
  "/ai-logs": "AI Diagnosis Logs",
};

export default function Navbar() {
  const { user } = useAuth();
  const location = useLocation();
  const title = pageTitles[location.pathname] || "Dashboard";

  const now = new Date();
  const timeStr = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  const dateStr = now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  return (
    <header className="topbar">
      <div>
        <h1 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)" }}>
          {title}
        </h1>
        <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: "0.1rem" }}>
          {dateStr} · {timeStr}
        </p>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        {/* Plan badge for pro users */}
        {user?.subscriptionPlan === "pro" && (
          <div style={{
            background: "linear-gradient(135deg, rgba(139,92,246,0.2), rgba(14,165,233,0.1))",
            border: "1px solid rgba(139,92,246,0.3)",
            borderRadius: "999px",
            padding: "0.2rem 0.75rem",
            fontSize: "0.7rem",
            fontWeight: 700,
            color: "#a78bfa",
            letterSpacing: "0.05em"
          }}>
            ⚡ PRO
          </div>
        )}

        {/* Notification bell */}
        <button style={{
          width: 36, height: 36, borderRadius: "10px",
          background: "rgba(255,255,255,0.04)", border: "1px solid var(--bg-border)",
          color: "var(--text-secondary)", fontSize: "1rem", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center"
        }}>
          🔔
        </button>

        {/* Avatar */}
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: "linear-gradient(135deg, var(--primary), var(--accent))",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "0.9rem", fontWeight: 700, color: "white", cursor: "pointer"
        }}>
          {user?.name?.[0]?.toUpperCase() || "U"}
        </div>
      </div>
    </header>
  );
}
