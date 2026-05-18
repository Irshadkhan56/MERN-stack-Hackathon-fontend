import { useEffect, useState } from "react";
import api from "../services/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
function Admin() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const token = localStorage.getItem("token");

    const res = await api.get("/admin/stats", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    setStats(res.data);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>

      {stats && (
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white shadow p-4">
            <h2 className="text-xl">Doctors</h2>
            <p className="text-2xl font-bold">{stats.totalDoctors}</p>
          </div>

          <div className="bg-white shadow p-4">
            <h2 className="text-xl">Patients</h2>
            <p className="text-2xl font-bold">{stats.totalPatients}</p>
          </div>

          <div className="bg-white shadow p-4">
            <h2 className="text-xl">Appointments</h2>
            <p className="text-2xl font-bold">{stats.totalAppointments}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Admin;
