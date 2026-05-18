import { useEffect, useState } from "react";
import { adminService } from "../services/services";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import toast from "react-hot-toast";

const COLORS = ["#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddUser, setShowAddUser] = useState(false);
  
  // Add User Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("doctor");
  const [plan, setPlan] = useState("free");
  const [addingUser, setAddingUser] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([
        adminService.getStats(),
        adminService.getUsers(),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load admin stats");
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) return toast.error("Please fill all fields");

    setAddingUser(true);
    try {
      await adminService.createUser({
        name,
        email,
        password,
        role,
        subscriptionPlan: plan,
      });
      toast.success("User created successfully!");
      setShowAddUser(false);
      // Reset form
      setName("");
      setEmail("");
      setPassword("");
      setRole("doctor");
      setPlan("free");
      fetchData(); // refresh list
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create user");
    } finally {
      setAddingUser(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await adminService.deleteUser(id);
      toast.success("User deleted");
      fetchData();
    } catch (error) {
      toast.error("Failed to delete user");
    }
  };

  const handlePlanToggle = async (id, currentPlan) => {
    const nextPlan = currentPlan === "pro" ? "free" : "pro";
    try {
      await adminService.updatePlan(id, nextPlan);
      toast.success(`User plan updated to ${nextPlan.toUpperCase()}`);
      fetchData();
    } catch (error) {
      toast.error("Failed to update plan");
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "4rem" }}>
        <div className="spinner" style={{ width: 40, height: 40 }} />
      </div>
    );
  }

  // Formatting chart data
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthlyChartData = stats?.monthlyData?.map((d) => ({
    month: monthNames[d._id - 1] || `Month ${d._id}`,
    Appointments: d.count,
  })) || [];

  const pieChartData = stats?.statusData?.map((d) => ({
    name: d._id.toUpperCase(),
    value: d.count,
  })) || [];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h2 className="gradient-text" style={{ fontSize: "1.75rem", fontWeight: 800 }}>
            Admin Control Center
          </h2>
          <p className="page-subtitle">Monitor clinical operations and SaaS subscription plans</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddUser(true)}>
          ➕ Add Doctor / Staff
        </button>
      </div>

      {/* Stats Counter Grid */}
      <div className="stats-grid">
        <div className="stat-card" style={{ "--card-accent": "linear-gradient(90deg, #0ea5e9, #06b6d4)" }}>
          <div style={{ display: "flex", justifyContent: "between", alignItems: "center" }}>
            <div>
              <div className="stat-label">Total Doctors</div>
              <div className="stat-number">{stats?.totalDoctors || 0}</div>
            </div>
            <div className="stat-icon" style={{ background: "rgba(14,165,233,0.1)", color: "#0ea5e9" }}>🩺</div>
          </div>
        </div>

        <div className="stat-card" style={{ "--card-accent": "linear-gradient(90deg, #10b981, #34d399)" }}>
          <div style={{ display: "flex", justifyContent: "between", alignItems: "center" }}>
            <div>
              <div className="stat-label">Total Patients</div>
              <div className="stat-number">{stats?.totalPatients || 0}</div>
            </div>
            <div className="stat-icon" style={{ background: "rgba(16,185,129,0.1)", color: "#10b981" }}>👥</div>
          </div>
        </div>

        <div className="stat-card" style={{ "--card-accent": "linear-gradient(90deg, #f59e0b, #fbbf24)" }}>
          <div style={{ display: "flex", justifyContent: "between", alignItems: "center" }}>
            <div>
              <div className="stat-label">Total Appointments</div>
              <div className="stat-number">{stats?.totalAppointments || 0}</div>
            </div>
            <div className="stat-icon" style={{ background: "rgba(245,158,11,0.1)", color: "#f59e0b" }}>📅</div>
          </div>
        </div>

        <div className="stat-card" style={{ "--card-accent": "linear-gradient(90deg, #8b5cf6, #a78bfa)" }}>
          <div style={{ display: "flex", justifyContent: "between", alignItems: "center" }}>
            <div>
              <div className="stat-label">Simulated Monthly Revenue</div>
              <div className="stat-number">PKR {stats?.revenue?.toLocaleString() || 0}</div>
            </div>
            <div className="stat-icon" style={{ background: "rgba(139,92,246,0.1)", color: "#8b5cf6" }}>💰</div>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid-2 mb-6">
        <div className="section-card">
          <div className="section-header">
            <h3 style={{ fontSize: "1rem", fontWeight: 700 }}>Monthly Appointment Forecast</h3>
          </div>
          <div className="section-body">
            {monthlyChartData.length > 0 ? (
              <div style={{ width: "100%", height: 260 }}>
                <ResponsiveContainer>
                  <LineChart data={monthlyChartData}>
                    <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={11} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} />
                    <Tooltip contentStyle={{ background: "#0d1526", borderColor: "var(--bg-border)" }} />
                    <Line type="monotone" dataKey="Appointments" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-state-icon">📊</span>
                <p>No historical monthly appointment data</p>
              </div>
            )}
          </div>
        </div>

        <div className="section-card">
          <div className="section-header">
            <h3 style={{ fontSize: "1rem", fontWeight: 700 }}>Appointment Status Share</h3>
          </div>
          <div className="section-body">
            {pieChartData.length > 0 ? (
              <div style={{ width: "100%", height: 260, display: "flex", alignItems: "center" }}>
                <div style={{ width: "50%", height: "100%" }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={pieChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: "#0d1526", borderColor: "var(--bg-border)" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ width: "50%", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {pieChartData.map((item, index) => (
                    <div key={item.name} style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem" }}>
                      <div style={{ width: 12, height: 12, borderRadius: 3, background: COLORS[index % COLORS.length] }} />
                      <span style={{ color: "var(--text-secondary)" }}>{item.name}:</span>
                      <span style={{ fontWeight: 700 }}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-state-icon">🍩</span>
                <p>No appointment distribution data</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Users / Staff List */}
      <div className="section-card">
        <div className="section-header">
          <h3 style={{ fontSize: "1rem", fontWeight: 700 }}>Clinic Staff & SaaS User Accounts</h3>
          <span className="badge badge-confirmed" style={{ fontSize: "0.75rem" }}>
            {users.length} Registered Users
          </span>
        </div>
        <div className="section-body" style={{ padding: 0, overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>User Name</th>
                <th>Email Address</th>
                <th>Assigned Role</th>
                <th>SaaS Plan</th>
                <th>Plan Control</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td style={{ fontWeight: 600, color: "var(--text-primary)" }}>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`badge badge-${user.role}`}>{user.role.toUpperCase()}</span>
                  </td>
                  <td>
                    <span className={`badge badge-${user.subscriptionPlan === "pro" ? "confirmed" : "pending"}`}>
                      {user.subscriptionPlan?.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    {user.role === "doctor" || user.role === "patient" ? (
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handlePlanToggle(user._id, user.subscriptionPlan)}
                      >
                        ⚡ Toggle to {user.subscriptionPlan === "pro" ? "FREE" : "PRO"}
                      </button>
                    ) : (
                      <span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>SaaS N/A</span>
                    )}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteUser(user._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddUser && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: "flex", justifyContent: "between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 700 }}>Create New Clinic Member</h3>
              <button
                style={{ background: "none", border: "none", color: "var(--text-muted)", fontSize: "1.2rem", cursor: "pointer" }}
                onClick={() => setShowAddUser(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddUser}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="Dr. Sarah Connor"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  className="form-input"
                  type="email"
                  placeholder="s.connor@clinic.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Login Password</label>
                <input
                  className="form-input"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select
                    className="form-select"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="doctor">Doctor</option>
                    <option value="receptionist">Receptionist</option>
                    <option value="patient">Patient</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">SaaS Subscription</label>
                  <select
                    className="form-select"
                    value={plan}
                    onChange={(e) => setPlan(e.target.value)}
                  >
                    <option value="free">Free Tier</option>
                    <option value="pro">Pro SaaS Tier</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 justify-end mt-6">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowAddUser(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={addingUser}
                >
                  {addingUser ? <span className="spinner" /> : "Save User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
