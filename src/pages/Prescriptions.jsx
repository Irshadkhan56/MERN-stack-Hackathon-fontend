import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { prescriptionService, patientService, aiService } from "../services/services";
import DashboardLayout from "../layouts/DashboardLayout";
import toast from "react-hot-toast";

export default function Prescriptions() {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State for Writing Prescription
  const [showAdd, setShowAdd] = useState(false);
  const [selectedPat, setSelectedPat] = useState("");
  const [medicines, setMedicines] = useState([""]);
  const [instructions, setInstructions] = useState("");
  const [saving, setSaving] = useState(false);

  // AI Explainer State
  const [selectedPres, setSelectedPres] = useState(null);
  const [aiExplain, setAiExplain] = useState(null);
  const [loadingExplain, setLoadingExplain] = useState(false);

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    setLoading(true);
    try {
      let presRes;
      if (user.role === "patient") {
        const patRes = await patientService.getAll();
        const matched = patRes.data.find(
          (p) => p.name?.toLowerCase() === user.name?.toLowerCase()
        );
        if (matched) {
          presRes = await prescriptionService.getByPatient(matched._id);
        } else {
          presRes = { data: [] };
        }
      } else {
        presRes = await prescriptionService.getAll();
      }

      setPrescriptions(presRes.data);

      if (user.role === "doctor" || user.role === "admin") {
        const patRes = await patientService.getAll();
        setPatients(patRes.data);
        if (patRes.data.length > 0) setSelectedPat(patRes.data[0]._id);
      }
    } catch (error) {
      toast.error("Failed to load clinical prescription registry");
    } finally {
      setLoading(false);
    }
  };

  const handleAddMedicineField = () => {
    setMedicines([...medicines, ""]);
  };

  const handleMedicineChange = (idx, val) => {
    const next = [...medicines];
    next[idx] = val;
    setMedicines(next);
  };

  const handleRemoveMedicineField = (idx) => {
    if (medicines.length === 1) return;
    setMedicines(medicines.filter((_, i) => i !== idx));
  };

  const handleCreatePrescription = async (e) => {
    e.preventDefault();
    const filteredMeds = medicines.filter((m) => m.trim() !== "");
    if (filteredMeds.length === 0 || !instructions) {
      return toast.error("Please add at least 1 medicine and dosage instructions");
    }

    setSaving(true);
    try {
      await prescriptionService.create({
        patientId: selectedPat,
        medicines: filteredMeds,
        instructions,
      });
      toast.success("Prescription issued successfully!");
      setShowAdd(false);
      // Reset Form
      setMedicines([""]);
      setInstructions("");
      fetchPrescriptions();
    } catch (error) {
      toast.error("Failed to save prescription file");
    } finally {
      setSaving(false);
    }
  };

  const handleExplain = async (pres) => {
    setSelectedPres(pres);
    setLoadingExplain(true);
    setAiExplain(null);
    try {
      const res = await aiService.explainPrescription({
        medicines: pres.medicines,
        instructions: pres.instructions,
        patientAge: pres.patientId?.age || 30,
        patientGender: pres.patientId?.gender || "Male",
      });
      setAiExplain(res.data);
    } catch (error) {
      toast.error("Could not obtain AI prescription advice");
    } finally {
      setLoadingExplain(false);
    }
  };

  const handlePrint = (pres) => {
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>Rx - MediCare AI</title>
          <style>
            body { font-family: sans-serif; color: #333; padding: 40px; }
            .border-box { border: 2px dashed #0ea5e9; padding: 25px; border-radius: 12px; }
            .flex-row { display: flex; justify-content: space-between; margin-bottom: 25px; border-bottom: 2px solid #333; padding-bottom: 15px; }
            .med-list { font-size: 18px; margin: 20px 0; }
            .rx { font-size: 36px; font-weight: bold; color: #0ea5e9; }
            .footer { margin-top: 60px; font-size: 11px; text-align: center; color: #888; }
          </style>
        </head>
        <body>
          <div class="border-box">
            <div class="flex-row">
              <div>
                <h2>🏥 MediCare AI</h2>
                <p>Digital Prescription Ledger</p>
              </div>
              <div style="text-align: right">
                <strong>Rx Date:</strong> ${new Date(pres.createdAt).toLocaleDateString()}<br/>
                <strong>Consultant:</strong> Dr. ${pres.doctorId?.name || "Consultant"}
              </div>
            </div>
            <div>
              <p><strong>Patient File:</strong> ${pres.patientId?.name || "Anonymous Patient"}</p>
              <p><strong>Age / Gender:</strong> ${pres.patientId?.age || "N/A"} / ${pres.patientId?.gender || "N/A"}</p>
            </div>
            <div class="rx">℞</div>
            <div class="med-list">
              ${pres.medicines.map((m) => `<p>• <strong>${m}</strong></p>`).join("")}
            </div>
            <hr/>
            <h3>Usage Instructions:</h3>
            <p>${pres.instructions}</p>
            <div class="footer">
              MediCare SaaS Clinic. Computer-generated clinic prescription ledger.
            </div>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this prescription record?")) return;
    try {
      await prescriptionService.delete(id);
      toast.success("Prescription deleted");
      fetchPrescriptions();
    } catch (error) {
      toast.error("Failed to delete record");
    }
  };

  return (
    <DashboardLayout>
      <div className="fade-in">
        <div className="page-header">
          <div>
            <h2 className="gradient-text" style={{ fontSize: "1.75rem", fontWeight: 800 }}>
              Prescription Registry
            </h2>
            <p className="page-subtitle">Track, write, and obtain automated AI clinical explanations for patients.</p>
          </div>
          {user.role === "doctor" && (
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
              ✍️ New Prescription
            </button>
          )}
        </div>

        {/* Prescription List */}
        <div className="section-card">
          <div className="section-body" style={{ padding: 0, overflowX: "auto" }}>
            {loading ? (
              <div style={{ display: "flex", justifyContent: "center", padding: "4rem" }}>
                <div className="spinner" style={{ width: 40, height: 40 }} />
              </div>
            ) : prescriptions.length > 0 ? (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Prescribing Physician</th>
                    <th>Medicines</th>
                    <th>Date Issued</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {prescriptions.map((pres) => (
                    <tr key={pres._id}>
                      <td style={{ color: "var(--text-primary)", fontWeight: 600 }}>
                        {pres.patientId?.name || "Unknown Patient"}
                      </td>
                      <td>Dr. {pres.doctorId?.name || "Consultant"}</td>
                      <td style={{ color: "var(--primary-light)" }}>{pres.medicines?.join(", ")}</td>
                      <td>{new Date(pres.createdAt).toLocaleDateString()}</td>
                      <td style={{ textAlign: "right" }} className="flex justify-end gap-1">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleExplain(pres)}
                        >
                          🤖 AI Guide
                        </button>
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => handlePrint(pres)}
                        >
                          🖨️ PDF
                        </button>
                        {(user.role === "admin" || user.role === "doctor") && (
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(pres._id)}
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state">
                <span className="empty-state-icon">📋</span>
                <p>No prescriptions registered in database logs</p>
              </div>
            )}
          </div>
        </div>

        {/* Add Modal */}
        {showAdd && (
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: 540 }}>
              <div style={{ display: "flex", justifyContent: "between", alignItems: "center", marginBottom: "1.5rem" }}>
                <h3 style={{ fontSize: "1.2rem", fontWeight: 700 }}>Issue Digital Prescription</h3>
                <button
                  style={{ background: "none", border: "none", color: "var(--text-muted)", fontSize: "1.2rem", cursor: "pointer" }}
                  onClick={() => setShowAdd(false)}
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreatePrescription}>
                <div className="form-group">
                  <label className="form-label">Select Patient Profile</label>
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
                </div>

                <div className="form-group">
                  <label className="form-label">Medicines list</label>
                  <div className="space-y-2">
                    {medicines.map((med, idx) => (
                      <div key={idx} style={{ display: "flex", gap: "0.5rem" }}>
                        <input
                          className="form-input"
                          placeholder="E.g., Paracetamol 500mg (1-0-1)"
                          value={med}
                          onChange={(e) => handleMedicineChange(idx, e.target.value)}
                          required
                        />
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleRemoveMedicineField(idx)}
                          style={{ padding: "0 0.75rem" }}
                        >
                          🗑️
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm mt-2"
                    onClick={handleAddMedicineField}
                  >
                    ➕ Add Drug Field
                  </button>
                </div>

                <div className="form-group">
                  <label className="form-label">Usage Instructions / Remarks</label>
                  <textarea
                    className="form-textarea"
                    placeholder="E.g., Take twice daily after meals for 5 days. Complete dosage."
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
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
                    disabled={saving || patients.length === 0}
                  >
                    {saving ? <span className="spinner" /> : "Confirm & Print ledger"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* AI Explainer Modal */}
        {selectedPres && (
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: 640 }}>
              <div style={{ display: "flex", justifyContent: "between", alignItems: "center", marginBottom: "1.5rem" }}>
                <div className="ai-badge">🤖 Medicare AI Clinical Advisor</div>
                <button
                  style={{ background: "none", border: "none", color: "var(--text-muted)", fontSize: "1.2rem", cursor: "pointer" }}
                  onClick={() => setSelectedPres(null)}
                >
                  ✕
                </button>
              </div>

              {loadingExplain ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "2rem", gap: "1rem" }}>
                  <div className="spinner" style={{ width: 30, height: 30 }} />
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>Generating automated medication advice...</p>
                </div>
              ) : (
                <div className="slide-up">
                  <div style={{ marginBottom: "1.25rem", padding: "1rem", background: "rgba(255,255,255,0.02)", borderRadius: "10px", border: "1px solid var(--bg-border)" }}>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "0.25rem" }}>Active Prescription Details</div>
                    <div style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--primary-light)" }}>
                      {selectedPres.medicines?.join(", ")}
                    </div>
                  </div>

                  {aiExplain && (
                    <div className="space-y-4">
                      <div>
                        <h4 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "0.25rem", color: "var(--text-primary)" }}>
                          💡 Medical Summary
                        </h4>
                        <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                          {aiExplain.medicineExplanations}
                        </p>
                      </div>

                      <div>
                        <h4 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "0.25rem", color: "var(--text-primary)" }}>
                          🥗 Diet & Lifestyle Adjustments
                        </h4>
                        <ul style={{ fontSize: "0.85rem", color: "var(--text-secondary)", paddingLeft: "1.2rem", lineHeight: 1.5 }}>
                          {aiExplain.lifestyle?.map((item, idx) => <li key={idx}>{item}</li>)}
                        </ul>
                      </div>

                      <div>
                        <h4 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "0.25rem", color: "var(--text-primary)" }}>
                          🛡️ Preventive Tips
                        </h4>
                        <ul style={{ fontSize: "0.85rem", color: "var(--text-secondary)", paddingLeft: "1.2rem", lineHeight: 1.5 }}>
                          {aiExplain.preventive?.map((item, idx) => <li key={idx}>{item}</li>)}
                        </ul>
                      </div>

                      <div style={{ padding: "0.75rem", background: "rgba(239,68,68,0.05)", borderRadius: "8px", border: "1px solid rgba(239,68,68,0.1)" }}>
                        <h4 style={{ fontSize: "0.85rem", fontWeight: 700, color: "#ef4444", marginBottom: "0.25rem" }}>
                          ⚠️ Emergency Warnings
                        </h4>
                        <p style={{ fontSize: "0.8rem", color: "#f87171" }}>
                          {aiExplain.emergency}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
