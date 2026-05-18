import { useState, useEffect } from "react";
import { aiService, patientService } from "../services/services";
import DashboardLayout from "../layouts/DashboardLayout";
import toast from "react-hot-toast";

export default function AiChecker() {
  const [patients, setPatients] = useState([]);
  const [selectedPat, setSelectedPat] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Male");
  const [history, setHistory] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const res = await patientService.getAll();
      setPatients(res.data);
      if (res.data.length > 0) {
        setSelectedPat(res.data[0]._id);
        setAge(res.data[0].age);
        setGender(res.data[0].gender);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handlePatientSelect = (id) => {
    setSelectedPat(id);
    const pat = patients.find((p) => p._id === id);
    if (pat) {
      setAge(pat.age);
      setGender(pat.gender);
    }
  };

  const handleSymptomCheck = async (e) => {
    e.preventDefault();
    if (!symptoms) return toast.error("Please describe active symptoms");

    setLoading(true);
    setResult(null);
    try {
      const res = await aiService.checkSymptoms({
        symptoms,
        age: parseInt(age) || 30,
        gender,
        history,
        patientId: selectedPat || null,
      });
      setResult(res.data);
      toast.success("AI Symptom diagnostics complete!");
    } catch (error) {
      toast.error("Failed to run AI Symptom diagnostic checks");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="fade-in">
        <div className="page-header">
          <div>
            <h2 className="gradient-text" style={{ fontSize: "1.75rem", fontWeight: 800 }}>
              AI Clinical Diagnostics
            </h2>
            <p className="page-subtitle">Assist patient clinical workflows using smart symptom diagnosis checking.</p>
          </div>
          <div className="ai-badge">⚡ Powered by Gemini AI</div>
        </div>

        <div className="grid-2">
          {/* Diagnostic Input Form */}
          <div className="section-card">
            <div className="section-header">
              <h3 style={{ fontSize: "1rem", fontWeight: 700 }}>Diagnostics Input Form</h3>
            </div>
            <div className="section-body">
              <form onSubmit={handleSymptomCheck}>
                <div className="form-group">
                  <label className="form-label">Link to Patient Profile (Optional)</label>
                  <select
                    className="form-select"
                    value={selectedPat}
                    onChange={(e) => handlePatientSelect(e.target.value)}
                  >
                    <option value="">-- Generic Diagnostics (No Profile) --</option>
                    {patients.map((pat) => (
                      <option key={pat._id} value={pat._id}>
                        {pat.name} (Contact: {pat.contact})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Patient Age</label>
                    <input
                      className="form-input"
                      type="number"
                      placeholder="E.g., 25"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Patient Gender</label>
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

                <div className="form-group">
                  <label className="form-label">Medical History / Chronic Conditions</label>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="E.g., Asthma, Hypertension, Diabetes, None"
                    value={history}
                    onChange={(e) => setHistory(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Describe Active Symptoms</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Describe symptoms in detail (E.g., Persistent dry cough for 3 days, low-grade fever, fatigue, no chest pain)..."
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-full mt-4"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="spinner" /> AI Analyzing...
                    </span>
                  ) : (
                    "🚀 Launch AI Symptom Diagnosis"
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* AI Response Panel */}
          <div>
            {result ? (
              <div className="ai-card slide-up">
                <div style={{ display: "flex", justifyContent: "between", alignItems: "center", marginBottom: "1rem" }}>
                  <div className="ai-badge" style={{ margin: 0 }}>⚡ Diagnostic Assessment</div>
                  {result.isAiFallback && (
                    <span className="badge badge-pending" style={{ fontSize: "0.65rem" }}>Fallback active</span>
                  )}
                </div>

                <div className="space-y-4">
                  {/* Risk Alert Banner */}
                  <div style={{
                    padding: "1rem",
                    borderRadius: "12px",
                    background: result.riskLevel === "High" ? "rgba(239,68,68,0.08)" : result.riskLevel === "Medium" ? "rgba(245,158,11,0.08)" : "rgba(16,185,129,0.08)",
                    border: `1px solid ${result.riskLevel === "High" ? "rgba(239,68,68,0.2)" : result.riskLevel === "Medium" ? "rgba(245,158,11,0.2)" : "rgba(16,185,129,0.2)"}`,
                    display: "flex", justifyContent: "between", alignItems: "center"
                  }}>
                    <div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Assessment Risk Flag</div>
                      <div style={{
                        fontSize: "1.2rem", fontWeight: 800,
                        color: result.riskLevel === "High" ? "var(--danger)" : result.riskLevel === "Medium" ? "var(--warning)" : "var(--success)"
                      }}>
                        ⚠️ {result.riskLevel?.toUpperCase()} RISK DETECTED
                      </div>
                    </div>
                  </div>

                  {/* Possible Conditions */}
                  <div>
                    <h4 style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.5rem" }}>
                      🧬 Suggested Possible Conditions
                    </h4>
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                      {result.possibleConditions?.map((cond, idx) => (
                        <span key={idx} className="badge badge-confirmed" style={{ fontSize: "0.75rem" }}>
                          {cond}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Suggested Medical Tests */}
                  <div>
                    <h4 style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.5rem" }}>
                      🧪 Suggested Pathology / Radiology Tests
                    </h4>
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                      {result.suggestedTests?.map((test, idx) => (
                        <span key={idx} className="badge badge-pending" style={{ fontSize: "0.75rem" }}>
                          {test}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Detailed Explanation */}
                  <div>
                    <h4 style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.25rem" }}>
                      📝 Medical Assessment Explainer
                    </h4>
                    <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.6, background: "rgba(255,255,255,0.02)", padding: "1rem", borderRadius: "10px", border: "1px solid var(--bg-border)" }}>
                      {result.explanation}
                    </p>
                  </div>

                  <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontStyle: "italic", textAlign: "center", borderTop: "1px solid var(--bg-border)", paddingTop: "1rem" }}>
                    Disclaimer: This assessment is generated by an artificial intelligence model and is intended solely for clinical supportive workflows. Always verify with actual clinical diagnostics.
                  </div>
                </div>
              </div>
            ) : (
              <div className="section-card" style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", minHeight: 400 }}>
                <div className="empty-state">
                  <span className="empty-state-icon" style={{ fontSize: "3.5rem" }}>🤖</span>
                  <h4 style={{ color: "var(--text-primary)", marginTop: "1rem" }}>Awaiting Symptom Analysis</h4>
                  <p style={{ maxWidth: 300, textAlign: "center" }}>
                    Fill out the clinical diagnostics form on the left to generate an automated symptom check.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
