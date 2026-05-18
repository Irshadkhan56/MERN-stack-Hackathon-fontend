import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../layouts/DashboardLayout";
import AdminDashboard from "./AdminDashboard";
import DoctorDashboard from "./DoctorDashboard";
import ReceptionistDashboard from "./ReceptionistDashboard";
import PatientDashboard from "./PatientDashboard";

export default function Dashboard() {
  const { user } = useAuth();

  const renderDashboard = () => {
    switch (user?.role) {
      case "admin":
        return <AdminDashboard />;
      case "doctor":
        return <DoctorDashboard />;
      case "receptionist":
        return <ReceptionistDashboard />;
      case "patient":
        return <PatientDashboard />;
      default:
        return (
          <div style={{ textAlign: "center", padding: "4rem" }}>
            <h2>Unauthorized access role</h2>
          </div>
        );
    }
  };

  return <DashboardLayout>{renderDashboard()}</DashboardLayout>;
}
