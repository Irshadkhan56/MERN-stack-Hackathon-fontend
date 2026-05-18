import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const adminNav = [
  { icon: "📊", label: "Dashboard", to: "/dashboard" },
  { icon: "👥", label: "Manage Users", to: "/users" },
  { icon: "🩺", label: "Patients", to: "/patients" },
  { icon: "📅", label: "Appointments", to: "/appointments" },
  { icon: "📋", label: "Prescriptions", to: "/prescriptions" },
  { icon: "🤖", label: "AI Logs", to: "/ai-logs" },
];

const doctorNav = [
  { icon: "📊", label: "Dashboard", to: "/dashboard" },
  { icon: "📅", label: "Appointments", to: "/appointments" },
  { icon: "🩺", label: "Patients", to: "/patients" },
  { icon: "📋", label: "Prescriptions", to: "/prescriptions" },
  { icon: "🤖", label: "AI Symptom Checker", to: "/ai-checker" },
];

const receptionistNav = [
  { icon: "📊", label: "Dashboard", to: "/dashboard" },
  { icon: "🩺", label: "Patients", to: "/patients" },
  { icon: "📅", label: "Appointments", to: "/appointments" },
];

const patientNav = [
  { icon: "📊", label: "Dashboard", to: "/dashboard" },
  { icon: "📅", label: "My Appointments", to: "/appointments" },
  { icon: "📋", label: "My Prescriptions", to: "/prescriptions" },
];

const navByRole = {
  admin: adminNav,
  doctor: doctorNav,
  receptionist: receptionistNav,
  patient: patientNav,
};

const roleColors = {
  admin: "#8b5cf6",
  doctor: "#0ea5e9",
  receptionist: "#10b981",
  patient: "#f59e0b",
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = navByRole[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🏥</div>
        <div>
          <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--text-primary)" }}>
            MediCare AI
          </div>
          <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>Clinic Management</div>
        </div>
      </div>

      {/* User Info */}
      <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--bg-border)" }}>
        <div style={{
          background: "rgba(255,255,255,0.04)",
          borderRadius: "12px",
          padding: "0.75rem",
          display: "flex",
          alignItems: "center",
          gap: "0.75rem"
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: "50%",
            background: `linear-gradient(135deg, ${roleColors[user?.role] || "#0ea5e9"}, #0a0f1e)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "1rem", fontWeight: 700, flexShrink: 0
          }}>
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {user?.name}
            </div>
            <div style={{ fontSize: "0.65rem", marginTop: "0.1rem" }}>
              <span className={`badge badge-${user?.role}`} style={{ padding: "0.1rem 0.4rem", fontSize: "0.6rem" }}>
                {user?.role?.toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
          >
            <span className="nav-item-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div style={{ padding: "1rem 0.75rem", borderTop: "1px solid var(--bg-border)" }}>
        <button className="nav-item" onClick={handleLogout} style={{ color: "#f87171", width: "100%" }}>
          <span className="nav-item-icon">🚪</span>
          Logout
        </button>
      </div>
    </aside>
  );
}
