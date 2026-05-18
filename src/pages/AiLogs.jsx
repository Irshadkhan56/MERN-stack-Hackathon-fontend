import { useEffect, useState } from "react";
import { aiService } from "../services/services";
import DashboardLayout from "../layouts/DashboardLayout";
import toast from "react-hot-toast";

export default function AiLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await aiService.getLogs();
      setLogs(res.data);
    } catch (error) {
      toast.error("Failed to load diagnostic logs");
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
              AI Diagnosis Records
            </h2>
            <p className="page-subtitle">Monitor system-wide AI-assisted diagnostics and clinical checks.</p>
          </div>
          <span className="badge badge-confirmed" style={{ fontSize: "0.75rem" }}>
            {logs.length} System Logs
          </span>
        </div>

        {/* Logs Table */}
        <div className="section-card">
          <div className="section-body" style={{ padding: 0, overflowX: "auto" }}>
            {loading ? (
              <div style={{ display: "flex", justifyContent: "center", padding: "4rem" }}>
                <div className="spinner" style={{ width: 40, height: 40 }} />
              </div>
            ) : logs.length > 0 ? (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Patient File</th>
                    <th>Consultant</th>
                    <th>Symptoms Described</th>
                    <th>Risk Flag</th>
                    <th>Primary Diagnosis Suggestion</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log._id}>
                      <td style={{ color: "var(--text-primary)", fontWeight: 600 }}>
                        {log.patientId?.name || "Generic Walk-in"}
                      </td>
                      <td>Dr. {log.doctorId?.name || "Consultant"}</td>
                      <td style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {log.symptoms}
                      </td>
                      <td>
                        <span className={`badge badge-${log.riskLevel?.toLowerCase() || "low"}`}>
                          {log.riskLevel || "Low"}
                        </span>
                      </td>
                      <td style={{ color: "var(--primary-light)" }}>
                        {log.aiResponse?.possibleConditions?.join(", ") || "N/A"}
                      </td>
                      <td>{new Date(log.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state">
                <span className="empty-state-icon">🤖</span>
                <p>No system diagnostics logged yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
