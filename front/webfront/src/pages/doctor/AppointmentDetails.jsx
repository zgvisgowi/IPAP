import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { getAppointment, updateAppointmentStatus } from "../../api/appointments";
import { getAppointmentTreatments, createTreatment } from "../../api/treatments";
import { getApiErrorMessage } from "../../api/axios";
import { useAuthStore } from "../../store/authStore";
import DashboardShell from "../../components/layout/DashboardShell";
import { Spinner, ErrorAlert } from "../../components/ui/Feedback";
import { STATUS_LABELS, STATUS_OPTIONS } from "../../utils/constants";



const treatmentSchema = z.object({
  treatment_description: z.string().min(3, "მკურნალობის აღწერა სავალდებულოა"),
  prescribed_medications: z.string().optional(),
  notes: z.string().optional(),
});

export default function AppointmentDetail() {
  const { id } = useParams();
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const [apiError, setApiError] = useState("");
  const [showTreatmentForm, setShowTreatmentForm] = useState(false);

  // ---- ვიზიტის მონაცემები ----
  const { data: appointment, isLoading, isError } = useQuery({
    queryKey: ["appointment", id],
    queryFn: () => getAppointment(id),
  });

  // ---- მკურნალობები ----
  const { data: treatments = [], isLoading: treatmentsLoading } = useQuery({
    queryKey: ["treatments", id],
    queryFn: () => getAppointmentTreatments(id),
  });

  // ---- სტატუსის შეცვლა ----
  const statusMutation = useMutation({
    mutationFn: (status) => updateAppointmentStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointment", id] });
      queryClient.invalidateQueries({ queryKey: ["doctor-appointments"] });
    },
    onError: (error) => {
      setApiError(getApiErrorMessage(error, "სტატუსის შეცვლა ვერ მოხერხდა"));
    },
  });

  // ---- მკურნალობის დამატება ----
  const treatmentMutation = useMutation({
    mutationFn: (values) =>
      createTreatment({ ...values, appointment_id: id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["treatments", id] });
      setShowTreatmentForm(false);
      reset();
    },
    onError: (error) => {
      setApiError(getApiErrorMessage(error, "მკურნალობის დამატება ვერ მოხერხდა"));
    },
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(treatmentSchema),
  });

  if (isLoading) {
    return (
      <DashboardShell title="ვიზიტის დეტალები" user={user}>
        <div className="flex justify-center py-12">
          <Spinner className="h-7 w-7 text-brand-600" />
        </div>
      </DashboardShell>
    );
  }

  if (isError || !appointment) {
    return (
      <DashboardShell title="ვიზიტის დეტალები" user={user}>
        <ErrorAlert message="ვიზიტის ჩატვირთვა ვერ მოხერხდა" />
        <Link to="/doctor/appointments" className="btn-secondary mt-4 inline-flex">
          ← უკან
        </Link>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="ვიზიტის დეტალები" user={user}>
      {/* ---- უკან ბმული ---- */}
      <Link
        to="/doctor/appointments"
        className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700"
      >
        ← ვიზიტების სია
      </Link>

      <ErrorAlert message={apiError} />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ---- ვიზიტის ინფო ---- */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
            ვიზიტის ინფორმაცია
          </h2>

          <InfoCard>
            <InfoRow label="პაციენტი"
              value={`${appointment.patient?.user?.name ?? ""} ${appointment.patient?.user?.surname ?? ""}`}
            />
            <InfoRow label="თარიღი"
              value={appointment.appointment_date ?? appointment.date ?? "—"}
            />
            <InfoRow label="შენიშვნა"
              value={appointment.notes ?? appointment.reason ?? "—"}
            />
          </InfoCard>

          {/* სტატუსი */}
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="mb-3 text-sm font-medium text-slate-600">სტატუსი</p>
            <div className="flex flex-wrap gap-2">
              {STATUS_OPTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => statusMutation.mutate(s)}
                  disabled={appointment.status === s || statusMutation.isPending}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    appointment.status === s
                      ? STATUS_LABELS[s].className + " ring-2 ring-offset-1 ring-current"
                      : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  } disabled:cursor-not-allowed`}
                >
                  {STATUS_LABELS[s].label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ---- მკურნალობები ---- */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              მკურნალობები
            </h2>
            {!showTreatmentForm && (
              <button
                onClick={() => setShowTreatmentForm(true)}
                className="btn-primary"
              >
                + დამატება
              </button>
            )}
          </div>

          {/* მკურნალობის ფორმა */}
          {showTreatmentForm && (
            <div className="rounded-xl border border-brand-100 bg-brand-50/30 p-4">
              <p className="mb-3 text-sm font-semibold text-brand-700">
                ახალი მკურნალობა
              </p>
              <form
                onSubmit={handleSubmit((v) => treatmentMutation.mutate(v))}
                noValidate
                className="space-y-3"
              >
                <div>
                  <label className="field-label">მკურნალობის აღწერა</label>
                  <textarea
                    rows={3}
                    className={`field-input resize-none ${errors.treatment_description ? "field-input-error" : ""}`}
                    {...register("treatment_description")}
                  />
                  {errors.treatment_description && (
                    <p className="field-error">{errors.treatment_description.message}</p>
                  )}
                </div>
                <div>
                  <label className="field-label">
                    დანიშნული მედიკამენტები{" "}
                    <span className="text-slate-400">(არასავალდებულო)</span>
                  </label>
                  <textarea
                    rows={2}
                    className="field-input resize-none"
                    {...register("prescribed_medications")}
                  />
                </div>
                <div>
                  <label className="field-label">
                    შენიშვნები{" "}
                    <span className="text-slate-400">(არასავალდებულო)</span>
                  </label>
                  <textarea
                    rows={2}
                    className="field-input resize-none"
                    {...register("notes")}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => { setShowTreatmentForm(false); reset(); }}
                    className="btn-secondary"
                  >
                    გაუქმება
                  </button>
                  <button
                    type="submit"
                    disabled={treatmentMutation.isPending}
                    className="btn-primary"
                  >
                    {treatmentMutation.isPending ? <Spinner /> : "შენახვა"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* მკურნალობების სია */}
          {treatmentsLoading ? (
            <div className="flex justify-center py-6">
              <Spinner className="h-5 w-5 text-brand-600" />
            </div>
          ) : treatments.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 py-8 text-center text-sm text-slate-400">
              მკურნალობები არ დაემატა
            </div>
          ) : (
            <div className="space-y-3">
              {treatments.map((t) => (
                <div key={t.id} className="rounded-xl border border-slate-200 p-4">
                  <p className="mb-1 text-sm font-medium text-slate-800">
                    {t.treatment_description}
                  </p>
                  {t.prescribed_medications && (
                    <p className="text-xs text-slate-500">
                      💊 {t.prescribed_medications}
                    </p>
                  )}
                  {t.notes && (
                    <p className="mt-1 text-xs text-slate-400">📝 {t.notes}</p>
                  )}
                  <p className="mt-2 text-xs text-slate-400">
                    {t.created_at?.split("T")[0] ?? ""}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}

function InfoCard({ children }) {
  return (
    <div className="rounded-xl border border-slate-200 p-4 space-y-2">
      {children}
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex gap-2 text-sm">
      <span className="w-28 shrink-0 font-medium text-slate-500">{label}:</span>
      <span className="text-slate-800">{value}</span>
    </div>
  );
}