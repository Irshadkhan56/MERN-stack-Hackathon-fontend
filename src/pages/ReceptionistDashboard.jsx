import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { appointmentService, patientService, adminService } from "../services/services";
import toast from "react-hot-toast";

export default function ReceptionistDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form Modals
  const [showAddPatient, setShowAddPatient] = useState(false);
  const [showBookAppt, setShowBookAppt] = useState(false);

  // Add Patient Form State
  const [patName, setPatName] = useState("");
  const [patAge, setPatAge] = useState("");
  const [patGender, setPatGender] = useState("Male");
  const [patContact, setPatContact] = useState("");
  const [patBloodGroup, setPatBloodGroup] = useState("Unknown");
  const [patAllergies, setPatAllergies] = useState("None");
  const [patEmergencyName, setPatEmergencyName] = useState("");
  const [patEmergencyPhone, setPatEmergencyPhone] = useState("");
  const [savingPatient, setSavingPatient] = useState(false);

  // Book Appointment Form State
  const [selectedPat, setSelectedPat] = useState("");
  const [selectedDoc, setSelectedDoc] = useState("");
  const [apptDate, setApptDate] = useState("");
  const [bookingAppt, setBookingAppt] = useState(false);

  useEffect(() => {
    fetchReceptionistData();
  }, []);

  const fetchReceptionistData = async () => {
    setLoading(true);
    try {
      const [appRes, patRes, docRes] = await Promise.all([
        appointmentService.getAll(),
        patientService.getAll(),
        adminService.getDoctors(),
      ]);
      setAppointments(appRes.data);
      setPatients(patRes.data);
      setDoctors(docRes.data);
      if (patRes.data.length > 0) setSelectedPat(patRes.data[0]._id);
      if (docRes.data.length > 0) setSelectedDoc(docRes.data[0]._id);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load clinical schedule data");
    } finally {
      setLoading(false);
    }
  };

  const handleAddPatient = async (e) => {
    e.preventDefault();
    if (!patName || !patAge || !patContact) return toast.error("Please fill in all required fields");

    setSavingPatient(true);
    try {
      await patientService.create({
        name: patName,
        age: parseInt(patAge),
        gender: patGender,
        contact: patContact,
        bloodGroup: patBloodGroup,
        allergies: patAllergies,
        emergencyContactName: patEmergencyName,
        emergencyContactPhone: patEmergencyPhone,
        createdBy: user._id,
      });
      toast.success("Patient registered successfully!");
      setShowAddPatient(false);
      
      // Reset form
      setPatName("");
      setPatAge("");
      setPatContact("");
      setPatBloodGroup("Unknown");
      setPatAllergies("None");
      setPatEmergencyName("");
      setPatEmergencyPhone("");
      
      fetchReceptionistData();
    } catch (error) {
      toast.error("Failed to register patient");
    } finally {
      setSavingPatient(false);
    }
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!selectedPat || !selectedDoc || !apptDate) return toast.error("Please select all options");

    setBookingAppt(true);
    try {
      await appointmentService.create({
        patientId: selectedPat,
        doctorId: selectedDoc,
        date: apptDate,
        status: "confirmed", // Receptionist booking is auto confirmed
      });
      toast.success("Appointment booked successfully!");
      setShowBookAppt(false);
      setApptDate("");
      fetchReceptionistData();
    } catch (error) {
      toast.error("Failed to book appointment");
    } finally {
      setBookingAppt(false);
    }
  };

  const handleCancelAppointment = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    try {
      await appointmentService.delete(id);
      toast.success("Appointment cancelled");
      fetchReceptionistData();
    } catch (error) {
      toast.error("Failed to cancel appointment");
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "4rem" }}>
        <div className="spinner" style={{ width: 40, height: 40 }} />
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h2 className="gradient-text" style={{ fontSize: "1.75rem", fontWeight: 800 }}>
            Reception Operations
          </h2>
          <p className="page-subtitle">Welcome back, {user?.name}. Book appointments and manage waiting rooms.</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button className="btn btn-secondary" onClick={() => setShowAddPatient(true)}>
            ➕ Register Patient
          </button>
          <button className="btn btn-primary" onClick={() => setShowBookAppt(true)}>
            📅 Book Appointment
          </button>
        </div>
      </div>

      {/* Operations Stat Cards */}
      <div className="stats-grid">
        <div className="stat-card" style={{ "--card-accent": "linear-gradient(90deg, #10b981, #0ea5e9)" }}>
          <div style={{ display: "flex", justifyContent: "between", alignItems: "center" }}>
            <div>
              <div className="stat-label">Registered Patients</div>
              <div className="stat-number">{patients.length || 0}</div>
            </div>
            <div className="stat-icon" style={{ background: "rgba(16,185,129,0.1)", color: "#10b981" }}>👥</div>
          </div>
        </div>

        <div className="stat-card" style={{ "--card-accent": "linear-gradient(90deg, #8b5cf6, #38bdf8)" }}>
          <div style={{ display: "flex", justifyContent: "between", alignItems: "center" }}>
            <div>
              <div className="stat-label">Consulting Doctors</div>
              <div className="stat-number">{doctors.length || 0}</div>
            </div>
            <div className="stat-icon" style={{ background: "rgba(139,92,246,0.1)", color: "#8b5cf6" }}>🩺</div>
          </div>
        </div>

        <div className="stat-card" style={{ "--card-accent": "linear-gradient(90deg, #f59e0b, #ef4444)" }}>
          <div style={{ display: "flex", justifyContent: "between", alignItems: "center" }}>
            <div>
              <div className="stat-label">Total Booked Slots</div>
              <div className="stat-number">{appointments.length || 0}</div>
            </div>
            <div className="stat-icon" style={{ background: "rgba(245,158,11,0.1)", color: "#f59e0b" }}>⏱️</div>
          </div>
        </div>
      </div>

      {/* Waiting Room & Schedule Operations */}
      <div className="grid-2">
        {/* Appointments List */}
        <div className="section-card">
          <div className="section-header">
            <h3 style={{ fontSize: "1rem", fontWeight: 700 }}>Upcoming Consultations</h3>
            <span className="badge badge-confirmed">Active Schedule</span>
          </div>
          <div className="section-body" style={{ padding: 0 }}>
            {appointments.length > 0 ? (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Consultant</th>
                    <th>Date / Time</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.slice(0, 8).map((appt) => (
                    <tr key={appt._id}>
                      <td style={{ color: "var(--text-primary)", fontWeight: 600 }}>
                        {appt.patientId?.name || "Unknown"}
                      </td>
                      <td>Dr. {appt.doctorId?.name || "Not assigned"}</td>
                      <td>{appt.date}</td>
                      <td style={{ textAlign: "right" }}>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleCancelAppointment(appt._id)}
                        >
                          Cancel
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state">
                <span className="empty-state-icon">📅</span>
                <p>No schedules booked yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Recently Registered Patients */}
        <div className="section-card">
          <div className="section-header">
            <h3 style={{ fontSize: "1rem", fontWeight: 700 }}>Recent Patient Registries</h3>
            <span className="badge badge-pending">Registry</span>
          </div>
          <div className="section-body" style={{ padding: 0 }}>
            {patients.length > 0 ? (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Age / Gender</th>
                    <th>Blood Group</th>
                    <th>Contact</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.slice(0, 8).map((pat) => (
                    <tr key={pat._id}>
                      <td style={{ color: "var(--text-primary)", fontWeight: 600 }}>{pat.name}</td>
                      <td>{pat.age} yrs / {pat.gender}</td>
                      <td>
                        <span className="badge badge-pending" style={{ padding: "0.1rem 0.4rem", fontSize: "0.7rem" }}>
                          🩸 {pat.bloodGroup || "Unknown"}
                        </span>
                      </td>
                      <td>{pat.contact}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state">
                <span className="empty-state-icon">👥</span>
                <p>No patients registered yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Patient Modal */}
      {showAddPatient && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: 540 }}>
            <div style={{ display: "flex", justifyContent: "between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 700 }}>Register New Patient</h3>
              <button
                style={{ background: "none", border: "none", color: "var(--text-muted)", fontSize: "1.2rem", cursor: "pointer" }}
                onClick={() => setShowAddPatient(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddPatient}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="John Connor"
                  value={patName}
                  onChange={(e) => setPatName(e.target.value)}
                  required
                />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Age *</label>
                  <input
                    className="form-input"
                    type="number"
                    placeholder="35"
                    value={patAge}
                    onChange={(e) => setPatAge(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Gender *</label>
                  <select
                    className="form-select"
                    value={patGender}
                    onChange={(e) => setPatGender(e.target.value)}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Blood Group</label>
                  <select
                    className="form-select"
                    value={patBloodGroup}
                    onChange={(e) => setPatBloodGroup(e.target.value)}
                  >
                    <option value="Unknown">Unknown</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Contact Number *</label>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="+92 300 1234567"
                    value={patContact}
                    onChange={(e) => setPatContact(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Allergies (Medicines, Foods, etc.)</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="E.g., Penicillin, Peanuts, None"
                  value={patAllergies}
                  onChange={(e) => setPatAllergies(e.target.value)}
                />
              </div>

              <div style={{ borderTop: "1px solid var(--bg-border)", pt: "1rem", marginTop: "1rem" }}>
                <h4 style={{ fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.5rem", color: "var(--primary-light)" }}>
                  🚨 Emergency Contact Information
                </h4>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Contact Person Name</label>
                    <input
                      className="form-input"
                      type="text"
                      placeholder="E.g., Sarah Connor"
                      value={patEmergencyName}
                      onChange={(e) => setPatEmergencyName(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Emergency Phone</label>
                    <input
                      className="form-input"
                      type="text"
                      placeholder="E.g., +92 300 7654321"
                      value={patEmergencyPhone}
                      onChange={(e) => setPatEmergencyPhone(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2 justify-end mt-6">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowAddPatient(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={savingPatient}
                >
                  {savingPatient ? <span className="spinner" /> : "Register Patient"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Book Appointment Modal */}
      {showBookAppt && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: "flex", justifyContent: "between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 700 }}>Book Clinical Slot</h3>
              <button
                style={{ background: "none", border: "none", color: "var(--text-muted)", fontSize: "1.2rem", cursor: "pointer" }}
                onClick={() => setShowBookAppt(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleBookAppointment}>
              <div className="form-group">
                <label className="form-label">Select Patient</label>
                {patients.length > 0 ? (
                  <select
                    className="form-select"
                    value={selectedPat}
                    onChange={(e) => setSelectedPat(e.target.value)}
                  >
                    {patients.map((pat) => (
                      <option key={pat._id} value={pat._id}>
                        {pat.name} (Age: {pat.age})
                      </option>
                    ))}
                  </select>
                ) : (
                  <p style={{ color: "var(--danger)", fontSize: "0.85rem" }}>Please register a patient first</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Select Doctor (Consultant)</label>
                {doctors.length > 0 ? (
                  <select
                    className="form-select"
                    value={selectedDoc}
                    onChange={(e) => setSelectedDoc(e.target.value)}
                  >
                    {doctors.map((doc) => (
                      <option key={doc._id} value={doc._id}>
                        Dr. {doc.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p style={{ color: "var(--danger)", fontSize: "0.85rem" }}>No doctors registered in system</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Date & Time Slot</label>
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
                  onClick={() => setShowBookAppt(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={bookingAppt || patients.length === 0 || doctors.length === 0}
                >
                  {bookingAppt ? <span className="spinner" /> : "Confirm Slot"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
