import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { appointmentService, patientService, prescriptionService } from "../services/services";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDoctorData();
  }, []);

  const fetchDoctorData = async () => {
    setLoading(true);
    try {
      const [appRes, patRes, presRes] = await Promise.all([
        appointmentService.getByDoctor(user._id),
        patientService.getAll(),
        prescriptionService.getAll(),
      ]);
      setAppointments(appRes.data);
      setPatients(patRes.data);
      // Filter prescriptions written by this doctor
      const myPres = presRes.data.filter((p) => p.doctorId?._id === user._id || p.doctorId === user._id);
      setPrescriptions(myPres);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load doctor clinical data");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await appointmentService.update(id, { status });
      toast.success(`Appointment status updated to ${status}`);
      fetchDoctorData();
    } catch (error) {
      toast.error("Failed to update appointment");
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "4rem" }}>
        <div className="spinner" style={{ width: 40, height: 40 }} />
      </div>
    );
  }

  // Filter today's appointments
  const todayStr = new Date().toISOString().split("T")[0];
  const todaysAppointments = appointments.filter((a) => a.date === todayStr || a.date?.startsWith(todayStr));

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h2 className="gradient-text" style={{ fontSize: "1.75rem", fontWeight: 800 }}>
            Doctor Clinical Portal
          </h2>
          <p className="page-subtitle">Welcome back, {user?.name}. Check your daily schedules and assist patients.</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <Link to="/ai-checker" className="btn btn-secondary">
            🤖 Symptom Checker
          </Link>
          <Link to="/prescriptions" className="btn btn-primary">
            📝 Write Prescription
          </Link>
        </div>
      </div>

      {/* Clinical Metrics Cards */}
      <div className="stats-grid">
        <div className="stat-card" style={{ "--card-accent": "linear-gradient(90deg, #38bdf8, #0384c7)" }}>
          <div style={{ display: "flex", justifyContent: "between", alignItems: "center" }}>
            <div>
              <div className="stat-label">Total Consultations</div>
              <div className="stat-number">{appointments.length || 0}</div>
            </div>
            <div className="stat-icon" style={{ background: "rgba(14,165,233,0.1)", color: "#0ea5e9" }}>📅</div>
          </div>
        </div>

        <div className="stat-card" style={{ "--card-accent": "linear-gradient(90deg, #34d399, #10b981)" }}>
          <div style={{ display: "flex", justifyContent: "between", alignItems: "center" }}>
            <div>
              <div className="stat-label">Total Patients Managed</div>
              <div className="stat-number">{patients.length || 0}</div>
            </div>
            <div className="stat-icon" style={{ background: "rgba(16,185,129,0.1)", color: "#10b981" }}>🩺</div>
          </div>
        </div>

        <div className="stat-card" style={{ "--card-accent": "linear-gradient(90deg, #a78bfa, #8b5cf6)" }}>
          <div style={{ display: "flex", justifyContent: "between", alignItems: "center" }}>
            <div>
              <div className="stat-label">Prescriptions Issued</div>
              <div className="stat-number">{prescriptions.length || 0}</div>
            </div>
            <div className="stat-icon" style={{ background: "rgba(139,92,246,0.1)", color: "#8b5cf6" }}>📋</div>
          </div>
        </div>

        <div className="stat-card" style={{ "--card-accent": "linear-gradient(90deg, #f59e0b, #fbbf24)" }}>
          <div style={{ display: "flex", justifyContent: "between", alignItems: "center" }}>
            <div>
              <div className="stat-label">Today's Appointments</div>
              <div className="stat-number">{todaysAppointments.length || 0}</div>
            </div>
            <div className="stat-icon" style={{ background: "rgba(245,158,11,0.1)", color: "#f59e0b" }}>⏱️</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Today's Schedules */}
        <div className="section-card">
          <div className="section-header">
            <h3 style={{ fontSize: "1rem", fontWeight: 700 }}>Today's Waiting List</h3>
            <span className="badge badge-pending">Schedules</span>
          </div>
          <div className="section-body" style={{ padding: 0 }}>
            {todaysAppointments.length > 0 ? (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {todaysAppointments.map((appt) => (
                    <tr key={appt._id}>
                      <td style={{ color: "var(--text-primary)", fontWeight: 600 }}>
                        {appt.patientId?.name || "Anonymous"}
                      </td>
                      <td>
                        <span className={`badge badge-${appt.status}`}>{appt.status}</span>
                      </td>
                      <td style={{ textAlign: "right" }} className="flex justify-end gap-1">
                        {appt.status !== "completed" && (
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => handleUpdateStatus(appt._id, "completed")}
                          >
                            ✓ Complete
                          </button>
                        )}
                        {appt.status === "pending" && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleUpdateStatus(appt._id, "confirmed")}
                          >
                            Confirm
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state">
                <span className="empty-state-icon">☕</span>
                <p>No appointments scheduled for today</p>
              </div>
            )}
          </div>
        </div>

        {/* All Schedules & Logs */}
        <div className="section-card">
          <div className="section-header">
            <h3 style={{ fontSize: "1rem", fontWeight: 700 }}>All Appointments Overview</h3>
            <Link to="/appointments" style={{ fontSize: "0.8rem", color: "var(--primary-light)", textDecoration: "none" }}>
              View All
            </Link>
          </div>
          <div className="section-body" style={{ padding: 0 }}>
            {appointments.length > 0 ? (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.slice(0, 5).map((appt) => (
                    <tr key={appt._id}>
                      <td style={{ color: "var(--text-primary)", fontWeight: 600 }}>
                        {appt.patientId?.name || "Anonymous"}
                      </td>
                      <td>{appt.date}</td>
                      <td>
                        <span className={`badge badge-${appt.status}`}>{appt.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state">
                <span className="empty-state-icon">📅</span>
                <p>No historical schedules</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
