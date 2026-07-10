import { api } from "./axios";

export async function getMedicalReports() {
  const { data } = await api.get("/medical-reports");
  return data.data;
}

export async function downloadMedicalReport(id) {
  const response = await api.get(`/medical-reports/${id}/download`, {
    responseType: "blob", // ფაილის გადმოწერისთვის
  });
  return response;
}

export async function deleteMedicalReport(id) {
  const { data } = await api.delete(`/medical-reports/${id}`);
  return data;
}