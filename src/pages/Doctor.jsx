import { useEffect, useState } from "react";
import api from "../services/api";

function Doctor() {
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const token = localStorage.getItem("token");

    const patientsRes = await api.get("/patients", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const appointRes = await api.get("/appointments", {
      headers: { Authorization: `Bearer ${token}` },
    });

    setPatients(patientsRes.data);
    setAppointments(appointRes.data);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Doctor Panel</h1>

      {/* APPOINTMENTS */}
      <h2 className="text-xl font-semibold mt-4">Appointments</h2>

      <div className="bg-white p-4 shadow mt-2">
        {appointments.map((a) => (
          <div key={a._id} className="border-b py-2">
            <p>Patient: {a.patientId?.name}</p>
            <p>Status: {a.status}</p>
            <p>Date: {a.date}</p>
          </div>
        ))}
      </div>

      {/* PATIENTS */}
      <h2 className="text-xl font-semibold mt-6">Patients</h2>

      <div className="bg-white p-4 shadow mt-2">
        {patients.map((p) => (
          <div key={p._id} className="border-b py-2">
            <p>Name: {p.name}</p>
            <p>Age: {p.age}</p>
            <p>Gender: {p.gender}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Doctor;
