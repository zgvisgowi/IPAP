import { api } from "./axios";

export async function getAppointmentTreatments(appointmentId) {
  const { data } = await api.get(`/appointments/${appointmentId}/treatments`);
  return data.data;
}

export async function createTreatment(payload) {
  const { data } = await api.post("/treatments", payload);
  return data.data;
}

export async function updateTreatment(id, payload) {
  const { data } = await api.put(`/treatments/${id}`, payload);
  return data.data;
}