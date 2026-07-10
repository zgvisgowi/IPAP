import { api } from "./axios";

export async function getPatients(search = "") {
  const { data } = await api.get("/patients", {
    params: search ? { search } : {},
  });
  return data.data;
}

export async function getPatient(id) {
  const { data } = await api.get(`/patients/${id}`);
  return data.data;
}

export async function updatePatient(id, payload) {
  const { data } = await api.put(`/patients/${id}`, payload);
  return data.data;
}