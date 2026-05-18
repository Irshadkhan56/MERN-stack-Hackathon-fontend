import { useState } from "react";
import api from "../services/api";

function Prescription() {
  const [patientId, setPatientId] = useState("");
  const [medicine, setMedicine] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    await api.post(
      "/prescriptions",
      {
        patientId,
        medicines: [medicine],
        instructions: "Take after food",
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    alert("Prescription Added");
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">
        Add Prescription
      </h1>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <input
          placeholder="Patient ID"
          className="border p-2 w-full"
          onChange={(e) => setPatientId(e.target.value)}
        />

        <input
          placeholder="Medicine"
          className="border p-2 w-full"
          onChange={(e) => setMedicine(e.target.value)}
        />

        <button className="bg-blue-600 text-white px-4 py-2">
          Save
        </button>
      </form>
    </div>
  );
}

export default Prescription;