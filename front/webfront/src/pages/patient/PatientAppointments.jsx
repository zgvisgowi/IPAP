import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  getPatientAppointments,
  createAppointment,
  cancelAppointment,
} from "../../api/appointments";
import { getDoctors } from "../../api/doctors";
import { getApiErrorMessage } from "../../api/axios";
import { useAuthStore } from "../../store/authStore";
import DashboardShell from "../../components/layout/DashboardShell";
import { Spinner, ErrorAlert } from "../../components/ui/Feedback";
import { STATUS_LABELS, STATUS_OPTIONS } from "../../utils/constants";



const appointmentSchema = z.object({
  doctor_id: z.string().min(1, "ექიმი სავალდებულოა"),
  appointment_date_time: z.string().min(1, "თარიღი სავალდებულოა"),
  notes: z.string().optional(),
});

export default function PatientAppointments() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [cancelConfirm, setCancelConfirm] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [apiError, setApiError] = useState("");

  const { data: appointments = [], isLoading, isError } = useQuery({
    queryKey: ["patient-appointments"],
    queryFn: getPatientAppointments,
  });

  const { data: doctors = [] } = useQuery({
    queryKey: ["doctors"],
    queryFn: getDoctors,
  });

  // ---- ვიზიტის დაჯავშნა ----
  const createMutation = useMutation({
    mutationFn: createAppointment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patient-appointments"] });
      closeModal();
    },
    onError: (error) => {
      setApiError(getApiErrorMessage(error, "დაჯავშნა ვერ მოხერხდა"));
    },
  });

  // ---- გაუქმება ----
  const cancelMutation = useMutation({
    mutationFn: cancelAppointment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patient-appointments"] });
      setCancelConfirm(null);
    },
    onError: (error) => {
      setApiError(getApiErrorMessage(error, "გაუქმება ვერ მოხერხდა"));
    },
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      doctor_id: "",
      appointment_date_time: "",
      notes: "",
    },
  });

  const openModal = () => {
    reset();
    setApiError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setApiError("");
    reset();
  };

  const filtered = statusFilter
    ? appointments.filter((a) => a.status === statusFilter)
    : appointments;

  return (
    <DashboardShell title="ჩემი ვიზიტები" user={user}>
      {/* ---- Header ---- */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="field-input w-auto"
        >
          <option value="">ყველა სტატუსი</option>
          {Object.entries(STATUS_LABELS).map(([key, { label }]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>

        <p className="text-sm text-slate-500">
          სულ:{" "}
          <span className="font-semibold text-slate-700">{filtered.length}</span>
        </p>

        <button onClick={openModal} className="btn-primary ml-auto">
          + ვიზიტის დაჯავშნა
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
      {isError && <ErrorAlert message="ვიზიტების ჩატვირთვა ვერ მოხერხდა" />}

      {/* ---- სია ---- */}
      {!isLoading && !isError && (
        <>
          {filtered.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 py-10 text-center">
              <p className="text-sm text-slate-400">ვიზიტები არ მოიძებნა</p>
              <button onClick={openModal} className="btn-primary mt-4">
                + ვიზიტის დაჯავშნა
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((appt) => (
                <div
                  key={appt.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3"
                >
                  <div className="space-y-0.5">
                    <p className="font-medium text-slate-800">
                      {appt.doctor?.user?.name} {appt.doctor?.user?.surname}
                    </p>
                    <p className="text-xs text-slate-500">
                      {appt.doctor?.speciality ?? "—"} •{" "}
                      {appt.appointment_date_time ?? appt.appointment_date ?? appt.date ?? "—"}
                    </p>
                    {appt.notes && (
                      <p className="text-xs text-slate-400">{appt.notes}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_LABELS[appt.status]?.className}`}>
                      {STATUS_LABELS[appt.status]?.label ?? appt.status}
                    </span>
                    {appt.status !== "cancelled" && appt.status !== "completed" && (
                      <button
                        onClick={() => setCancelConfirm(appt)}
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        გაუქმება
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ---- დაჯავშნის მოდალი ---- */}
      {isModalOpen && (
        <Modal title="ვიზიტის დაჯავშნა" onClose={closeModal}>
          <ErrorAlert message={apiError} />
          <form
            onSubmit={handleSubmit((v) => createMutation.mutate(v))}
            noValidate
            className="space-y-4"
          >
            <div>
              <label className="field-label">ექიმი</label>
              <select
                className={`field-input ${errors.doctor_id ? "field-input-error" : ""}`}
                defaultValue=""
                {...register("doctor_id")}
              >
                <option value="" disabled>აირჩიეთ ექიმი</option>
                {doctors.map((d) => (
                  <option key={d.id} value={String(d.id)}>
                    {d.user?.name} {d.user?.surname} — {d.speciality ?? ""}
                  </option>
                ))}
              </select>
              {errors.doctor_id && (
                <p className="field-error">{errors.doctor_id.message}</p>
              )}
            </div>

            <div>
              <label className="field-label">თარიღი და დრო</label>
              <input
                type="datetime-local"
                className={`field-input ${errors.appointment_date_time ? "field-input-error" : ""}`}
                {...register("appointment_date_time")}
              />
              {errors.appointment_date_time && (
                <p className="field-error">{errors.appointment_date_time.message}</p>
              )}
            </div>

            <div>
              <label className="field-label">
                შენიშვნა{" "}
                <span className="text-slate-400">(არასავალდებულო)</span>
              </label>
              <textarea
                rows={3}
                className="field-input resize-none"
                placeholder="მოკლედ აღწერეთ ვიზიტის მიზეზი..."
                {...register("notes")}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={closeModal} className="btn-secondary">
                გაუქმება
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="btn-primary"
              >
                {createMutation.isPending ? <Spinner /> : "დაჯავშნა"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ---- გაუქმების დადასტურება ---- */}
      {cancelConfirm && (
        <Modal title="ვიზიტის გაუქმება" onClose={() => setCancelConfirm(null)}>
          <p className="mb-6 text-sm text-slate-600">
            დარწმუნებული ხართ, რომ გსურთ გააუქმოთ ვიზიტი?{" "}
            <span className="font-semibold text-slate-800">
              {cancelConfirm.doctor?.user?.name}{" "}
              {cancelConfirm.doctor?.user?.surname} —{" "}
              {cancelConfirm.appointment_date ?? cancelConfirm.date ?? ""}
            </span>
          </p>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setCancelConfirm(null)}
              className="btn-secondary"
            >
              უკან
            </button>
            <button
              onClick={() => cancelMutation.mutate(cancelConfirm.id)}
              disabled={cancelMutation.isPending}
              className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {cancelMutation.isPending ? <Spinner /> : "გაუქმება"}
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