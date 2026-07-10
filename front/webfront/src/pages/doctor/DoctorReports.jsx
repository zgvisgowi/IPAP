import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getMedicalReports, downloadMedicalReport } from "../../api/medicalReports";
import { getPatients } from "../../api/patients";
import { getApiErrorMessage } from "../../api/axios";
import { useAuthStore } from "../../store/authStore";
import DashboardShell from "../../components/layout/DashboardShell";
import { Spinner, ErrorAlert } from "../../components/ui/Feedback";
import { api } from "../../api/axios";

// Report ატვირთვა multipart/form-data-ით
async function uploadMedicalReport(payload) {
  const formData = new FormData();
  formData.append("patient_id", payload.patient_id);
  formData.append("file", payload.file);
  const { data } = await api.post("/medical-reports", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data;
}

async function deleteMedicalReport(id) {
  const { data } = await api.delete(`/medical-reports/${id}`);
  return data;
}

export default function DoctorReports() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [apiError, setApiError] = useState("");
  const [formError, setFormError] = useState("");

  const { data: reports = [], isLoading, isError } = useQuery({
    queryKey: ["medical-reports"],
    queryFn: getMedicalReports,
  });

  const { data: patients = [] } = useQuery({
    queryKey: ["patients", ""],
    queryFn: () => getPatients(""),
  });

  const uploadMutation = useMutation({
    mutationFn: uploadMedicalReport,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medical-reports"] });
      closeModal();
    },
    onError: (error) => {
      setFormError(getApiErrorMessage(error, "ატვირთვა ვერ მოხერხდა"));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteMedicalReport,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medical-reports"] });
      setDeleteConfirm(null);
    },
    onError: (error) => {
      setApiError(getApiErrorMessage(error, "წაშლა ვერ მოხერხდა"));
    },
  });

  const openModal = () => {
    setSelectedPatientId("");
    setSelectedFile(null);
    setFormError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedPatientId("");
    setSelectedFile(null);
    setFormError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");
    if (!selectedPatientId) {
      setFormError("აირჩიეთ პაციენტი");
      return;
    }
    if (!selectedFile) {
      setFormError("აირჩიეთ ფაილი");
      return;
    }
    uploadMutation.mutate({
      patient_id: selectedPatientId,
      file: selectedFile,
    });
  };

  const handleDownload = async (report) => {
    setDownloadingId(report.id);
    setApiError("");
    try {
      const response = await downloadMedicalReport(report.id);
      const blob = new Blob([response.data], {
        type: response.headers["content-type"] ?? "application/octet-stream",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const disposition = response.headers["content-disposition"];
      const filename = disposition
        ? disposition.split("filename=")[1]?.replace(/"/g, "")
        : `report-${report.id}.pdf`;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setApiError(getApiErrorMessage(error, "გადმოწერა ვერ მოხერხდა"));
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <DashboardShell title="სამედიცინო ანგარიშები" user={user}>
      {/* ---- Header ---- */}
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-slate-500">
          სულ:{" "}
          <span className="font-semibold text-slate-700">{reports.length}</span>
        </p>
        <button onClick={openModal} className="btn-primary">
          + ანგარიშის ატვირთვა
        </button>
      </div>

      <ErrorAlert message={apiError} />

      {/* ---- Loading ---- */}
      {isLoading && (
        <div className="flex justify-center py-12">
          <Spinner className="h-7 w-7 text-brand-600" />
        </div>
      )}

      {/* ---- Error ---- */}
      {isError && <ErrorAlert message="ანგარიშების ჩატვირთვა ვერ მოხერხდა" />}

      {/* ---- სია ---- */}
      {!isLoading && !isError && (
        <>
          {reports.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 py-10 text-center text-sm text-slate-400">
              სამედიცინო ანგარიშები არ მოიძებნა
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-500">
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">
                        {report.file_name ?? `ანგარიში #${report.id}`}
                      </p>
                      <p className="text-xs text-slate-400">
                        {report.patient?.user?.name}{" "}
                        {report.patient?.user?.surname} •{" "}
                        {report.created_at?.split("T")[0] ?? "—"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDownload(report)}
                      disabled={downloadingId === report.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-brand-200 px-3 py-1.5 text-xs font-semibold text-brand-600 hover:bg-brand-50 disabled:opacity-60"
                    >
                      {downloadingId === report.id ? (
                        <Spinner className="h-3.5 w-3.5" />
                      ) : (
                        "გადმოწერა"
                      )}
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(report)}
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      წაშლა
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ---- ატვირთვის მოდალი ---- */}
      {isModalOpen && (
        <Modal title="ანგარიშის ატვირთვა" onClose={closeModal}>
          <ErrorAlert message={formError} />
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="field-label">პაციენტი</label>
              <select
                className="field-input"
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
              >
                <option value="">აირჩიეთ პაციენტი</option>
                {patients.map((p) => (
                  <option key={p.id} value={String(p.id)}>
                    {p.user?.name} {p.user?.surname}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label">ფაილი (PDF)</label>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                onChange={(e) => setSelectedFile(e.target.files[0] ?? null)}
                className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
              />
              {selectedFile && (
                <p className="mt-1 text-xs text-slate-500">
                  არჩეული: {selectedFile.name}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={closeModal} className="btn-secondary">
                გაუქმება
              </button>
              <button
                type="submit"
                disabled={uploadMutation.isPending}
                className="btn-primary"
              >
                {uploadMutation.isPending ? <Spinner /> : "ატვირთვა"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ---- წაშლის დადასტურება ---- */}
      {deleteConfirm && (
        <Modal title="ანგარიშის წაშლა" onClose={() => setDeleteConfirm(null)}>
          <p className="mb-6 text-sm text-slate-600">
            დარწმუნებული ხართ, რომ გსურთ წაშლა?{" "}
            <span className="font-semibold text-slate-800">
              {deleteConfirm.file_name ?? `ანგარიში #${deleteConfirm.id}`}
            </span>
          </p>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setDeleteConfirm(null)}
              className="btn-secondary"
            >
              გაუქმება
            </button>
            <button
              onClick={() => deleteMutation.mutate(deleteConfirm.id)}
              disabled={deleteMutation.isPending}
              className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {deleteMutation.isPending ? <Spinner /> : "წაშლა"}
            </button>
          </div>
        </Modal>
      )}
    </DashboardShell>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-800">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}