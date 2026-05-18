import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { patientService } from "../services/services";
import DashboardLayout from "../layouts/DashboardLayout";
import toast from "react-hot-toast";

export default function Patients() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Modals
  const [showAdd, setShowAdd] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);

  // Form State
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Male");
  const [contact, setContact] = useState("");
  const [bloodGroup, setBloodGroup] = useState("Unknown");
  const [allergies, setAllergies] = useState("None");
  const [emergencyContactName, setEmergencyContactName] = useState("");
  const [emergencyContactPhone, setEmergencyContactPhone] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const res = await patientService.getAll();
      setPatients(res.data);
    } catch (error) {
      toast.error("Failed to load patient records");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !age || !contact) return toast.error("Please fill in all required fields");

    setSaving(true);
    try {
      const payload = {
        name,
        age: parseInt(age),
        gender,
        contact,
        bloodGroup,
        allergies,
        emergencyContactName,
        emergencyContactPhone,
      };

      if (editingPatient) {
        await patientService.update(editingPatient._id, payload);
        toast.success("Patient details updated");
      } else {
        await patientService.create({
          ...payload,
          createdBy: user._id,
        });
        toast.success("Patient registered successfully!");
      }
      setShowAdd(false);
      setEditingPatient(null);
      
      // Reset
      setName("");
      setAge("");
      setContact("");
      setBloodGroup("Unknown");
      setAllergies("None");
      setEmergencyContactName("");
      setEmergencyContactPhone("");
      
      fetchPatients();
    } catch (error) {
      toast.error("Operation failed");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (pat) => {
    setEditingPatient(pat);
    setName(pat.name);
    setAge(pat.age);
    setGender(pat.gender);
    setContact(pat.contact);
    setBloodGroup(pat.bloodGroup || "Unknown");
    setAllergies(pat.allergies || "None");
    setEmergencyContactName(pat.emergencyContactName || "");
    setEmergencyContactPhone(pat.emergencyContactPhone || "");
    setShowAdd(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this patient record?")) return;
    try {
      await patientService.delete(id);
      toast.success("Patient record deleted");
      fetchPatients();
    } catch (error) {
      toast.error("Failed to delete patient");
    }
  };

  const filteredPatients = patients.filter((p) =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.contact?.includes(search) ||
    p.bloodGroup?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="fade-in">
        <div className="page-header">
          <div>
            <h2 className="gradient-text" style={{ fontSize: "1.75rem", fontWeight: 800 }}>
              Patients Registry
            </h2>
            <p className="page-subtitle">Manage medical records, allergies, blood groups, and emergency contacts.</p>
          </div>
          {user.role !== "patient" && (
            <button className="btn btn-primary" onClick={() => { setEditingPatient(null); setShowAdd(true); }}>
              ➕ Register Patient
            </button>
          )}
        </div>

        {/* Search Filter */}
        <div className="mb-6" style={{ maxWidth: 400 }}>
          <input
            className="form-input"
            placeholder="🔍 Search by name, contact, or blood group..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Patients Table */}
        <div className="section-card">
          <div className="section-body" style={{ padding: 0, overflowX: "auto" }}>
            {loading ? (
              <div style={{ display: "flex", justifyContent: "center", padding: "4rem" }}>
                <div className="spinner" style={{ width: 40, height: 40 }} />
              </div>
            ) : filteredPatients.length > 0 ? (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Patient Name</th>
                    <th>Age / Gender</th>
                    <th>Blood Group</th>
                    <th>Allergies</th>
                    <th>Contact Info</th>
                    <th>Emergency Contact</th>
                    {user.role !== "patient" && <th style={{ textAlign: "right" }}>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredPatients.map((pat) => (
                    <tr key={pat._id}>
                      <td style={{ color: "var(--text-primary)", fontWeight: 600 }}>{pat.name}</td>
                      <td>{pat.age} yrs / {pat.gender}</td>
                      <td>
                        <span className="badge badge-pending" style={{ fontSize: "0.75rem", fontWeight: 700 }}>
                          🩸 {pat.bloodGroup || "Unknown"}
                        </span>
                      </td>
                      <td style={{ color: pat.allergies && pat.allergies !== "None" ? "#f87171" : "var(--text-muted)", fontSize: "0.8rem" }}>
                        ⚠️ {pat.allergies || "None"}
                      </td>
                      <td>{pat.contact}</td>
                      <td>
                        {pat.emergencyContactName ? (
                          <div style={{ fontSize: "0.75rem" }}>
                            <div style={{ fontWeight: 600, color: "var(--text-secondary)" }}>{pat.emergencyContactName}</div>
                            <div style={{ color: "var(--text-muted)" }}>{pat.emergencyContactPhone}</div>
                          </div>
                        ) : (
                          <span style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>N/A</span>
                        )}
                      </td>
                      {user.role !== "patient" && (
                        <td style={{ textAlign: "right" }} className="flex justify-end gap-1">
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleEdit(pat)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(pat._id)}
                          >
                            Delete
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state">
                <span className="empty-state-icon">👥</span>
                <p>No matching patient records found</p>
              </div>
            )}
          </div>
        </div>

        {/* Add/Edit Modal */}
        {showAdd && (
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: 540 }}>
              <div style={{ display: "flex", justifyContent: "between", alignItems: "center", marginBottom: "1.5rem" }}>
                <h3 style={{ fontSize: "1.2rem", fontWeight: 700 }}>
                  {editingPatient ? "Modify Patient Profile" : "Register Patient Profile"}
                </h3>
                <button
                  style={{ background: "none", border: "none", color: "var(--text-muted)", fontSize: "1.2rem", cursor: "pointer" }}
                  onClick={() => setShowAdd(false)}
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="E.g., John Connor"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Age *</label>
                    <input
                      className="form-input"
                      type="number"
                      placeholder="E.g., 28"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Gender *</label>
                    <select
                      className="form-select"
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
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
                      value={bloodGroup}
                      onChange={(e) => setBloodGroup(e.target.value)}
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
                      placeholder="E.g., +92 321 9876543"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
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
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value)}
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
                        value={emergencyContactName}
                        onChange={(e) => setEmergencyContactName(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Emergency Phone</label>
                      <input
                        className="form-input"
                        type="text"
                        placeholder="E.g., +92 300 7654321"
                        value={emergencyContactPhone}
                        onChange={(e) => setEmergencyContactPhone(e.target.value)}
                      />
                    </div>
                  </div>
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
                    disabled={saving}
                  >
                    {saving ? <span className="spinner" /> : "Save Profile"}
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
