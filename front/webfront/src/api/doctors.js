import { api } from "./axios";

export async function getDoctors() {
  const { data } = await api.get("/doctors");
  return data.data;
}

export async function getDoctor(id) {
  const { data } = await api.get(`/doctors/${id}`);
  return data.data;
}

export async function updateDoctor(id, payload) {
  const { data } = await api.put(`/doctors/${id}`, payload);
  return data.data;
}