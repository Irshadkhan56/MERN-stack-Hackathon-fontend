import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { appointmentService, patientService, adminService } from "../services/services";
import DashboardLayout from "../layouts/DashboardLayout";
import toast from "react-hot-toast";

export default function Appointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showAdd, setShowAdd] = useState(false);
  const [selectedPat, setSelectedPat] = useState("");
  const [selectedDoc, setSelectedDoc] = useState("");
  const [apptDate, setApptDate] = useState("");
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      let apptRes;
      if (user.role === "doctor") {
        apptRes = await appointmentService.getByDoctor(user._id);
      } else if (user.role === "patient") {
        // Find matching patient record
        const patRes = await patientService.getAll();
        const matched = patRes.data.find(
          (p) => p.name?.toLowerCase() === user.name?.toLowerCase()
        );
        if (matched) {
          apptRes = await appointmentService.getByPatient(matched._id);
        } else {
          apptRes = { data: [] };
        }
      } else {
        apptRes = await appointmentService.getAll();
      }

      setAppointments(apptRes.data);

      if (user.role === "admin" || user.role === "receptionist" || user.role === "patient") {
        const [patRes, docRes] = await Promise.all([
          patientService.getAll(),
          adminService.getDoctors(),
        ]);
        setPatients(patRes.data);
        setDoctors(docRes.data);
        if (patRes.data.length > 0) setSelectedPat(patRes.data[0]._id);
        if (docRes.data.length > 0) setSelectedDoc(docRes.data[0]._id);
      }
    } catch (error) {
      toast.error("Failed to load appointment schedule");
    } finally {
      setLoading(false);
    }
  };

  const handleBookAppt = async (e) => {
    e.preventDefault();
    if (!apptDate) return toast.error("Please choose a date");

    let patId = selectedPat;
    if (user.role === "patient") {
      const matched = patients.find(
        (p) => p.name?.toLowerCase() === user.name?.toLowerCase()
      );
      if (!matched) {
        return toast.error("Patient registry file not created yet. Contact Receptionist.");
      }
      patId = matched._id;
    }

    setBooking(true);
    try {
      await appointmentService.create({
        patientId: patId,
        doctorId: selectedDoc,
        date: apptDate,
        status: user.role === "patient" ? "pending" : "confirmed",
      });
      toast.success("Appointment slot requested!");
      setShowAdd(false);
      setApptDate("");
      fetchAppointments();
    } catch (error) {
      toast.error("Failed to book slot");
    } finally {
      setBooking(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await appointmentService.update(id, { status });
      toast.success(`Appointment marked ${status}`);
      fetchAppointments();
    } catch (error) {
      toast.error("Failed to update schedule status");
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    try {
      await appointmentService.delete(id);
      toast.success("Appointment cancelled successfully");
      fetchAppointments();
    } catch (error) {
      toast.error("Failed to cancel appointment");
    }
  };

  return (
    <DashboardLayout>
      <div className="fade-in">
        <div className="page-header">
          <div>
            <h2 className="gradient-text" style={{ fontSize: "1.75rem", fontWeight: 800 }}>
              Consultation Schedules
            </h2>
            <p className="page-subtitle">Track real-time clinical schedules and patient waiting lists.</p>
          </div>
          {(user.role === "patient" || user.role === "receptionist" || user.role === "admin") && (
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
              📅 Request Appointment Slot
            </button>
          )}
        </div>

        {/* Appointment Grid List */}
        <div className="section-card">
          <div className="section-body" style={{ padding: 0, overflowX: "auto" }}>
            {loading ? (
              <div style={{ display: "flex", justifyContent: "center", padding: "4rem" }}>
                <div className="spinner" style={{ width: 40, height: 40 }} />
              </div>
            ) : appointments.length > 0 ? (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Patient File Name</th>
                    <th>Consulting Doctor</th>
                    <th>Date Slot</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appt) => (
                    <tr key={appt._id}>
                      <td style={{ color: "var(--text-primary)", fontWeight: 600 }}>
                        {appt.patientId?.name || "Anonymous Patient"}
                      </td>
                      <td>Dr. {appt.doctorId?.name || "General Practitioner"}</td>
                      <td>{appt.date}</td>
                      <td>
                        <span className={`badge badge-${appt.status}`}>{appt.status}</span>
                      </td>
                      <td style={{ textAlign: "right" }} className="flex justify-end gap-1">
                        {user.role === "doctor" && appt.status !== "completed" && (
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => handleUpdateStatus(appt._id, "completed")}
                          >
                            ✓ Complete
                          </button>
                        )}
                        {user.role === "doctor" && appt.status === "pending" && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleUpdateStatus(appt._id, "confirmed")}
                          >
                            Confirm
                          </button>
                        )}
                        {(user.role === "admin" || user.role === "receptionist" || user.role === "patient") && (
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleCancel(appt._id)}
                          >
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state">
                <span className="empty-state-icon">📅</span>
                <p>No appointments booked in clinical schedule logs</p>
              </div>
            )}
          </div>
        </div>

        {/* Request Modal */}
        {showAdd && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div style={{ display: "flex", justifyContent: "between", alignItems: "center", marginBottom: "1.5rem" }}>
                <h3 style={{ fontSize: "1.2rem", fontWeight: 700 }}>Request Medical Consultation</h3>
                <button
                  style={{ background: "none", border: "none", color: "var(--text-muted)", fontSize: "1.2rem", cursor: "pointer" }}
                  onClick={() => setShowAdd(false)}
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleBookAppt}>
                {user.role !== "patient" && (
                  <div className="form-group">
                    <label className="form-label">Select Patient Profile</label>
                    <select
                      className="form-select"
                      value={selectedPat}
                      onChange={(e) => setSelectedPat(e.target.value)}
                    >
                      {patients.map((pat) => (
                        <option key={pat._id} value={pat._id}>
                          {pat.name} (Contact: {pat.contact})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Choose Consultant Doctor</label>
                  <select
                    className="form-select"
                    value={selectedDoc}
                    onChange={(e) => setSelectedDoc(e.target.value)}
                  >
                    {doctors.map((doc) => (
                      <option key={doc._id} value={doc._id}>
                        Dr. {doc.name} ({doc.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Consultation Date</label>
                  <input
                    className="form-input"
                    type="date"
                    value={apptDate}
                    onChange={(e) => setApptDate(e.target.value)}
                    required
                  />
                </div>

                <div className="flex gap-2 justify-end mt-6">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowAdd(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={booking || doctors.length === 0}
                  >
                    {booking ? <span className="spinner" /> : "Request Slot"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
