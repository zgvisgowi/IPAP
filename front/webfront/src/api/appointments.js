import { api } from "./axios";

// Admin — კონკრეტული ექიმის ვიზიტები
export async function getDoctorAppointmentsById(doctorId) {
  const { data } = await api.get(`/auth/doctors/${doctorId}/appointments`);
  return data.data;
}

// Admin — კონკრეტული პაციენტის ვიზიტები
export async function getPatientAppointmentsById(patientId) {
  const { data } = await api.get(`/patients/${patientId}/appointments`);
  return data.data;
}

// Doctor — საკუთარი ვიზიტები
export async function getDoctorAppointments() {
  const { data } = await api.get("/appointments/doctor");
  return data.data;
}

// Patient — საკუთარი ვიზიტები
export async function getPatientAppointments() {
  const { data } = await api.get("/appointments/patient");
  return data.data;
}

export async function getAppointment(id) {
  const { data } = await api.get(`/appointments/${id}`);
  return data.data;
}

export async function createAppointment(payload) {
  const { data } = await api.post("/appointments", payload);
  return data.data;
}

export async function updateAppointmentStatus(id, status) {
  const { data } = await api.patch(`/appointments/${id}/status`, { status });
  return data.data;
}

export async function cancelAppointment(id) {
  const { data } = await api.patch(`/appointments/${id}/cancel`);
  return data.data;
}