import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { appointmentService, patientService, prescriptionService, aiService } from "../services/services";
import toast from "react-hot-toast";

export default function PatientDashboard() {
  const { user } = useAuth();
  const [patientRecord, setPatientRecord] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  // AI Explanation Modal State
  const [selectedPres, setSelectedPres] = useState(null);
  const [aiExplain, setAiExplain] = useState(null);
  const [loadingExplain, setLoadingExplain] = useState(false);

  useEffect(() => {
    fetchPatientData();
  }, []);

  const fetchPatientData = async () => {
    setLoading(true);
    try {
      // Find patient record matching user name
      const patRes = await patientService.getAll();
      const matchedRecord = patRes.data.find(
        (p) => p.name?.toLowerCase() === user?.name?.toLowerCase()
      );

      if (matchedRecord) {
        setPatientRecord(matchedRecord);
        const [appRes, presRes] = await Promise.all([
          appointmentService.getByPatient(matchedRecord._id),
          prescriptionService.getByPatient(matchedRecord._id),
        ]);
        setAppointments(appRes.data);
        setPrescriptions(presRes.data);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to load your patient file");
    } finally {
      setLoading(false);
    }
  };

  const handleExplainPrescription = async (pres) => {
    setSelectedPres(pres);
    setLoadingExplain(true);
    setAiExplain(null);
    try {
      const age = patientRecord?.age || 30;
      const gender = patientRecord?.gender || "Male";
      const res = await aiService.explainPrescription({
        medicines: pres.medicines,
        instructions: pres.instructions,
        patientAge: age,
        patientGender: gender,
      });
      setAiExplain(res.data);
      toast.success("AI Explanation ready!");
    } catch (error) {
      toast.error("Could not generate AI explanation");
    } finally {
      setLoadingExplain(false);
    }
  };

  const handleDownloadPrescription = (pres) => {
    // Elegant print layout for prescription PDF simulation
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>Prescription - Medicare AI</title>
          <style>
            body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #1e293b; padding: 40px; line-height: 1.6; }
            .header { border-bottom: 2px solid #0ea5e9; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
            .logo { font-size: 24px; font-weight: bold; color: #0ea5e9; }
            .meta { margin-bottom: 30px; display: grid; grid-template-columns: 1fr 1fr; gap: 15px; background: #f8fafc; padding: 15px; border-radius: 8px; }
            .rx { font-size: 32px; font-weight: bold; color: #0ea5e9; margin-bottom: 20px; }
            .medicines { margin-bottom: 40px; }
            .med-item { padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-size: 16px; font-weight: 500; }
            .footer { border-top: 1px solid #e2e8f0; padding-top: 20px; margin-top: 60px; text-align: center; font-size: 12px; color: #64748b; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">🏥 MediCare AI Clinic</div>
            <div style="text-align: right">
              <strong>Clinical Prescription</strong><br/>
              Date: ${new Date(pres.createdAt).toLocaleDateString()}
            </div>
          </div>
          <div class="meta">
            <div>
              <strong>Patient Name:</strong> ${patientRecord?.name}<br/>
              <strong>Age / Gender:</strong> ${patientRecord?.age} / ${patientRecord?.gender}
            </div>
            <div style="text-align: right">
              <strong>Prescribed By:</strong> Dr. ${pres.doctorId?.name || "Consultant"}<br/>
              <strong>Contact Email:</strong> ${pres.doctorId?.email || "N/A"}
            </div>
          </div>
          <div class="rx">℞</div>
          <div class="medicines">
            <h3>Prescribed Medications</h3>
            ${pres.medicines.map((m) => `<div class="med-item">• ${m}</div>`).join("")}
          </div>
          <div style="margin-bottom: 40px;">
            <h3>Instructions & Dosage Advice</h3>
            <p>${pres.instructions || "Follow directions as directed by your clinician."}</p>
          </div>
          <div class="footer">
            Generated securely by MediCare AI Clinic SaaS. This is a computer-generated clinical prescription.
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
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
            My Patient Portal
          </h2>
          <p className="page-subtitle">Access your clinical history, active prescriptions, and appointments.</p>
        </div>
      </div>

      {patientRecord ? (
        <div className="grid-3 mb-6">
          <div className="stat-card" style={{ "--card-accent": "linear-gradient(90deg, #10b981, #0ea5e9)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div className="stat-icon" style={{ background: "rgba(16,185,129,0.1)", color: "#10b981" }}>🩺</div>
              <div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Patient File</div>
                <div style={{ fontSize: "1.1rem", fontWeight: 700 }}>{patientRecord.name}</div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.1rem" }}>
                  Age: {patientRecord.age} · Gender: {patientRecord.gender}
                </div>
              </div>
            </div>
          </div>

          <div className="stat-card" style={{ "--card-accent": "linear-gradient(90deg, #38bdf8, #0384c7)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div className="stat-icon" style={{ background: "rgba(14,165,233,0.1)", color: "#0ea5e9" }}>📅</div>
              <div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Appointments</div>
                <div style={{ fontSize: "1.1rem", fontWeight: 700 }}>{appointments.length} Scheduled</div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.1rem" }}>
                  Active patient file timeline
                </div>
              </div>
            </div>
          </div>

          <div className="stat-card" style={{ "--card-accent": "linear-gradient(90deg, #a78bfa, #8b5cf6)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div className="stat-icon" style={{ background: "rgba(139,92,246,0.1)", color: "#8b5cf6" }}>📋</div>
              <div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Active Prescriptions</div>
                <div style={{ fontSize: "1.1rem", fontWeight: 700 }}>{prescriptions.length} Issued</div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.1rem" }}>
                  Downloadable prescription PDFs
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="alert alert-info mb-6">
          <span>ℹ️ Your profile register is not yet active. Please ask the clinic receptionist to add you as patient: <strong>{user?.name}</strong></span>
        </div>
      )}

      {patientRecord && (
        <div className="grid-2">
          {/* Active Prescriptions */}
          <div className="section-card">
            <div className="section-header">
              <h3 style={{ fontSize: "1rem", fontWeight: 700 }}>Active Prescriptions & Medications</h3>
              <span className="badge badge-confirmed">Clinical Rx</span>
            </div>
            <div className="section-body" style={{ padding: 0 }}>
              {prescriptions.length > 0 ? (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Prescribed By</th>
                      <th>Medications</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {prescriptions.map((pres) => (
                      <tr key={pres._id}>
                        <td style={{ color: "var(--text-primary)", fontWeight: 600 }}>
                          Dr. {pres.doctorId?.name || "Consultant"}
                        </td>
                        <td>{pres.medicines?.join(", ")}</td>
                        <td style={{ textAlign: "right" }} className="flex justify-end gap-1">
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleExplainPrescription(pres)}
                          >
                            🤖 Explain
                          </button>
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleDownloadPrescription(pres)}
                          >
                            🖨️ PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="empty-state">
                  <span className="empty-state-icon">📋</span>
                  <p>No prescriptions have been written for you yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Appointments Timeline */}
          <div className="section-card">
            <div className="section-header">
              <h3 style={{ fontSize: "1rem", fontWeight: 700 }}>My Consultations Log</h3>
              <span className="badge badge-pending">Timeline</span>
            </div>
            <div className="section-body" style={{ padding: 0 }}>
              {appointments.length > 0 ? (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Doctor</th>
                      <th>Scheduled Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((appt) => (
                      <tr key={appt._id}>
                        <td style={{ color: "var(--text-primary)", fontWeight: 600 }}>
                          Dr. {appt.doctorId?.name || "Consultant"}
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
                  <p>No appointment records found</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AI Prescription Explainer Modal */}
      {selectedPres && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: 640 }}>
            <div style={{ display: "flex", justifyContent: "between", alignItems: "center", marginBottom: "1.5rem" }}>
              <div className="ai-badge">🤖 Medicare AI Prescription Explainer</div>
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
                <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>AI is analyzing medications & instructions...</p>
              </div>
            ) : (
              <div className="slide-up">
                <div style={{ marginBottom: "1.25rem", padding: "1rem", background: "rgba(255,255,255,0.02)", borderRadius: "10px", border: "1px solid var(--bg-border)" }}>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "0.25rem" }}>Prescribed Medicines</div>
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
                        🥗 Lifestyle & Dietary Recommendation
                      </h4>
                      <ul style={{ fontSize: "0.85rem", color: "var(--text-secondary)", paddingLeft: "1.2rem", lineHeight: 1.5 }}>
                        {aiExplain.lifestyle?.map((item, idx) => <li key={idx}>{item}</li>)}
                      </ul>
                    </div>

                    <div>
                      <h4 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "0.25rem", color: "var(--text-primary)" }}>
                        🛡️ Preventive Care Advice
                      </h4>
                      <ul style={{ fontSize: "0.85rem", color: "var(--text-secondary)", paddingLeft: "1.2rem", lineHeight: 1.5 }}>
                        {aiExplain.preventive?.map((item, idx) => <li key={idx}>{item}</li>)}
                      </ul>
                    </div>

                    <div style={{ padding: "0.75rem", background: "rgba(239,68,68,0.05)", borderRadius: "8px", border: "1px solid rgba(239,68,68,0.1)" }}>
                      <h4 style={{ fontSize: "0.85rem", fontWeight: 700, color: "#ef4444", marginBottom: "0.25rem" }}>
                        ⚠️ Warning Signs / Emergency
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
  );
}
