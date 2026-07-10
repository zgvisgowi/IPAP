import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getPatient } from "../../api/patients";
import { getPatientAppointmentsById } from "../../api/appointments";
import { useAuthStore } from "../../store/authStore";
import DashboardShell from "../../components/layout/DashboardShell";
import { Spinner, ErrorAlert } from "../../components/ui/Feedback";
import { STATUS_LABELS, STATUS_OPTIONS } from "../../utils/constants";


export default function DoctorPatientDetail() {
  const { id } = useParams();
  const user = useAuthStore((s) => s.user);

  const { data: patient, isLoading, isError } = useQuery({
    queryKey: ["patient", id],
    queryFn: () => getPatient(id),
  });

  const { data: appointments = [], isLoading: apptLoading } = useQuery({
    queryKey: ["patient-appointments", id],
    queryFn: () => getPatientAppointmentsById(id),
  });

  if (isLoading) {
    return (
      <DashboardShell title="პაციენტის პროფილი" user={user}>
        <div className="flex justify-center py-12">
          <Spinner className="h-7 w-7 text-brand-600" />
        </div>
      </DashboardShell>
    );
  }

  if (isError || !patient) {
    return (
      <DashboardShell title="პაციენტის პროფილი" user={user}>
        <ErrorAlert message="პაციენტის ჩატვირთვა ვერ მოხერხდა" />
        <Link to="/doctor/patients" className="btn-secondary mt-4 inline-flex">
          ← უკან
        </Link>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="პაციენტის პროფილი" user={user}>
      <Link
        to="/doctor/patients"
        className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700"
      >
        ← პაციენტების სია
      </Link>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ---- პაციენტის ინფო ---- */}
        <div className="space-y-4">
          <div className="flex items-center gap-4 rounded-xl border border-slate-200 p-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xl font-bold text-brand-700">
              {patient.user?.name?.[0]?.toUpperCase() ?? "?"}
            </div>
            <div>
              <p className="text-lg font-bold text-slate-800">
                {patient.user?.name} {patient.user?.surname}
              </p>
              <p className="text-sm text-slate-500">{patient.user?.email}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 space-y-2">
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
              პერსონალური ინფო
            </h2>
            <InfoRow label="პირადი ნომ." value={patient.personal_id ?? patient.user?.personal_id ?? "—"} />
            <InfoRow label="სქესი" value={
              patient.gender === "male" ? "მამრობითი" :
              patient.gender === "female" ? "მდედრობითი" : "—"
            } />
            <InfoRow label="დაბ. თარიღი" value={patient.date_of_birth ?? "—"} />
            <InfoRow label="მისამართი" value={patient.address ?? "—"} />
            <InfoRow label="ტელეფონი" value={patient.user?.contact_number ?? "—"} />
          </div>
        </div>

        {/* ---- ვიზიტების ისტორია ---- */}
        <div className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
            ვიზიტების ისტორია
          </h2>

          {apptLoading ? (
            <div className="flex justify-center py-6">
              <Spinner className="h-5 w-5 text-brand-600" />
            </div>
          ) : appointments.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 py-8 text-center text-sm text-slate-400">
              ვიზიტები არ მოიძებნა
            </div>
          ) : (
            <div className="space-y-2">
              {appointments.map((appt) => (
                <Link
                  key={appt.id}
                  to={`/doctor/appointments/${appt.id}`}
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 hover:bg-slate-50"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {appt.appointment_date_time ?? appt.appointment_date ?? appt.date ?? "—"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {appt.notes ?? appt.reason ?? "შენიშვნა არ არის"}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_LABELS[appt.status]?.className}`}>
                    {STATUS_LABELS[appt.status]?.label ?? appt.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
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