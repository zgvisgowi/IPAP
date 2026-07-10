import { api } from "./axios";

export async function getMedicalRecords() {
  const { data } = await api.get("/medical-records");
  return data.data;
}

export async function getMedicalRecord(id) {
  const { data } = await api.get(`/medical-records/${id}`);
  return data.data;
}

export async function createMedicalRecord(payload) {
  const { data } = await api.post("/medical-records", payload);
  return data.data;
}

export async function updateMedicalRecord(id, payload) {
  const { data } = await api.put(`/medical-records/${id}`, payload);
  return data.data;
}