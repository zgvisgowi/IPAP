import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { getMedicalRecords, createMedicalRecord, updateMedicalRecord } from "../../api/medicalRecords";
import { getPatients } from "../../api/patients";
import { getApiErrorMessage } from "../../api/axios";
import { useAuthStore } from "../../store/authStore";
import DashboardShell from "../../components/layout/DashboardShell";
import { Spinner, ErrorAlert } from "../../components/ui/Feedback";

const recordSchema = z.object({
  patient_id: z.string().min(1, "პაციენტი სავალდებულოა"),
  record_date: z.string().min(1, "თარიღი სავალდებულოა"),
  record_details: z.string().min(3, "ჩანაწერის დეტალები სავალდებულოა"),
});

export default function DoctorRecords() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [apiError, setApiError] = useState("");

  const { data: records = [], isLoading, isError } = useQuery({
    queryKey: ["medical-records"],
    queryFn: getMedicalRecords,
  });

  const { data: patients = [] } = useQuery({
    queryKey: ["patients", ""],
    queryFn: () => getPatients(""),
  });

  const saveMutation = useMutation({
    mutationFn: (values) =>
      editingRecord
        ? updateMedicalRecord(editingRecord.id, values)
        : createMedicalRecord(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medical-records"] });
      closeModal();
    },
    onError: (error) => {
      setApiError(getApiErrorMessage(error, "შენახვა ვერ მოხერხდა"));
    },
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(recordSchema),
  });

  const openCreateModal = () => {
    setEditingRecord(null);
    reset({
      patient_id: "",
      record_date: new Date().toISOString().split("T")[0],
      record_details: "",
    });
    setApiError("");
    setIsModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingRecord(record);
    reset({
      patient_id: String(record.patient_id),
      record_date: record.record_date ?? "",
      record_details: record.record_details ?? "",
    });
    setApiError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingRecord(null);
    setApiError("");
  };

  return (
    <DashboardShell title="სამედიცინო ჩანაწერები" user={user}>
      {/* ---- Header ---- */}
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-slate-500">
          სულ:{" "}
          <span className="font-semibold text-slate-700">{records.length}</span>
        </p>
        <button onClick={openCreateModal} className="btn-primary">
          + ახალი ჩანაწერი
        </button>
      </div>

      {/* ---- Loading ---- */}
      {isLoading && (
        <div className="flex justify-center py-12">
          <Spinner className="h-7 w-7 text-brand-600" />
        </div>
      )}

      {/* ---- Error ---- */}
      {isError && <ErrorAlert message="ჩანაწერების ჩატვირთვა ვერ მოხერხდა" />}

      {/* ---- სია ---- */}
      {!isLoading && !isError && (
        <>
          {records.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 py-10 text-center text-sm text-slate-400">
              სამედიცინო ჩანაწერები არ მოიძებნა
            </div>
          ) : (
            <div className="space-y-3">
              {records.map((record) => (
                <div
                  key={record.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <p className="font-semibold text-slate-800">
                          {record.patient?.user?.name}{" "}
                          {record.patient?.user?.surname}
                        </p>
                        <span className="text-xs text-slate-400">
                          {record.record_date ?? "—"}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600">
                        {record.record_details}
                      </p>
                    </div>
                    <button
                      onClick={() => openEditModal(record)}
                      className="shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      რედაქტირება
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ---- მოდალი ---- */}
      {isModalOpen && (
        <Modal
          title={editingRecord ? "ჩანაწერის რედაქტირება" : "ახალი ჩანაწერი"}
          onClose={closeModal}
        >
          <ErrorAlert message={apiError} />
          <form
            onSubmit={handleSubmit((v) => saveMutation.mutate(v))}
            noValidate
            className="space-y-4"
          >
            <div>
              <label className="field-label">პაციენტი</label>
              <select
                className={`field-input ${errors.patient_id ? "field-input-error" : ""}`}
                defaultValue=""
                {...register("patient_id")}
              >
                <option value="" disabled>
                  აირჩიეთ პაციენტი
                </option>
                {patients.map((p) => (
                  <option key={p.id} value={String(p.id)}>
                    {p.user?.name} {p.user?.surname}
                  </option>
                ))}
              </select>
              {errors.patient_id && (
                <p className="field-error">{errors.patient_id.message}</p>
              )}
            </div>

            <div>
              <label className="field-label">თარიღი</label>
              <input
                type="date"
                className={`field-input ${errors.record_date ? "field-input-error" : ""}`}
                {...register("record_date")}
              />
              {errors.record_date && (
                <p className="field-error">{errors.record_date.message}</p>
              )}
            </div>

            <div>
              <label className="field-label">ჩანაწერის დეტალები</label>
              <textarea
                rows={4}
                className={`field-input resize-none ${errors.record_details ? "field-input-error" : ""}`}
                {...register("record_details")}
              />
              {errors.record_details && (
                <p className="field-error">{errors.record_details.message}</p>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={closeModal} className="btn-secondary">
                გაუქმება
              </button>
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="btn-primary"
              >
                {saveMutation.isPending ? <Spinner /> : "შენახვა"}
              </button>
            </div>
          </form>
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