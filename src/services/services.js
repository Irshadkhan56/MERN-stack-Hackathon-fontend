import api from "./api";

export const authService = {
  login: (data) => api.post("/auth/login", data),
  register: (data) => api.post("/auth/register", data),
  getMe: () => api.get("/auth/me"),
  resetPassword: (data) => api.post("/auth/reset-password", data),
};

export const patientService = {
  getAll: () => api.get("/patients"),
  getById: (id) => api.get(`/patients/${id}`),
  create: (data) => api.post("/patients", data),
  update: (id, data) => api.put(`/patients/${id}`, data),
  delete: (id) => api.delete(`/patients/${id}`),
};

export const appointmentService = {
  getAll: () => api.get("/appointments"),
  getByDoctor: (doctorId) => api.get(`/appointments/doctor/${doctorId}`),
  getByPatient: (patientId) => api.get(`/appointments/patient/${patientId}`),
  create: (data) => api.post("/appointments", data),
  update: (id, data) => api.put(`/appointments/${id}`, data),
  delete: (id) => api.delete(`/appointments/${id}`),
};

export const prescriptionService = {
  getAll: () => api.get("/prescriptions"),
  getByPatient: (patientId) => api.get(`/prescriptions/patient/${patientId}`),
  getById: (id) => api.get(`/prescriptions/${id}`),
  create: (data) => api.post("/prescriptions", data),
  delete: (id) => api.delete(`/prescriptions/${id}`),
};

export const adminService = {
  getStats: () => api.get("/admin/stats"),
  getUsers: () => api.get("/admin/users"),
  getDoctors: () => api.get("/admin/doctors"),
  createUser: (data) => api.post("/admin/users", data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  updatePlan: (id, plan) => api.put(`/admin/users/${id}/plan`, { subscriptionPlan: plan }),
};

export const aiService = {
  checkSymptoms: (data) => api.post("/ai/symptom-check", data),
  explainPrescription: (data) => api.post("/ai/prescription-explain", data),
  getLogs: () => api.get("/ai/logs"),
};
