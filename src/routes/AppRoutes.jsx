import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import Patients from "../pages/Patients";
import Appointments from "../pages/Appointments";
import Prescriptions from "../pages/Prescriptions";
import AiChecker from "../pages/AiChecker";
import AiLogs from "../pages/AiLogs";
import ProtectedRoute from "../components/ProtectedRoute";
import { Toaster } from "react-hot-toast";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      {/* Global Toast Alerts Container */}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#0d1526",
            color: "#f0f6ff",
            border: "1px solid #1e2d45",
            borderRadius: "12px",
            fontSize: "0.85rem",
          },
          success: { iconTheme: { primary: "#10b981", secondary: "#0d1526" } },
          error: { iconTheme: { primary: "#ef4444", secondary: "#0d1526" } },
        }}
      />

      <Routes>
        {/* Auth routes */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Unified Hub Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Patients Registry */}
        <Route
          path="/patients"
          element={
            <ProtectedRoute>
              <Patients />
            </ProtectedRoute>
          }
        />

        {/* Appointments List */}
        <Route
          path="/appointments"
          element={
            <ProtectedRoute>
              <Appointments />
            </ProtectedRoute>
          }
        />

        {/* Prescriptions List */}
        <Route
          path="/prescriptions"
          element={
            <ProtectedRoute>
              <Prescriptions />
            </ProtectedRoute>
          }
        />

        {/* AI Checker (Doctor and Admin/Receptionist fallback) */}
        <Route
          path="/ai-checker"
          element={
            <ProtectedRoute allowedRoles={["doctor", "admin", "receptionist"]}>
              <AiChecker />
            </ProtectedRoute>
          }
        />

        {/* System Diagnosis Logs (Admin only) */}
        <Route
          path="/ai-logs"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AiLogs />
            </ProtectedRoute>
          }
        />

        {/* Manage User Accounts (Admin only) */}
        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Dashboard /> {/* Failsafe: Dashboard has Manage Users panel inside AdminDashboard component */}
            </ProtectedRoute>
          }
        />

        {/* Wildcard redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
