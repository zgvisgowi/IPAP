import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getPatientAppointments } from "../../api/appointments";
import { useAuthStore } from "../../store/authStore";
import DashboardShell from "../../components/layout/DashboardShell";
import { Spinner, ErrorAlert } from "../../components/ui/Feedback";
import { STATUS_LABELS, STATUS_OPTIONS } from "../../utils/constants";





export default function PatientDashboard() {
  const user = useAuthStore((s) => s.user);

  const { data: appointments = [], isLoading, isError } = useQuery({
    queryKey: ["patient-appointments"],
    queryFn: getPatientAppointments,
  });

  const today = new Date().toISOString().split("T")[0];

  const upcoming = appointments.filter((a) => {
    const date = a.appointment_date ?? a.date ?? "";
    return (
      date >= today &&
      a.status !== "cancelled" &&
      a.status !== "completed"
    );
  });

  return (
    <DashboardShell title="ჩემი მომავალი ვიზიტები" user={user}>
      {/* ---- სტატისტიკა ---- */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard label="მომავალი" value={upcoming.length} color="brand" />
        <StatCard
          label="სულ ვიზიტი"
          value={appointments.length}
          color="blue"
        />
        <StatCard
          label="დასრულებული"
          value={appointments.filter((a) => a.status === "completed").length}
          color="green"
        />
      </div>

      {/* ---- Loading ---- */}
      {isLoading && (
        <div className="flex justify-center py-12">
          <Spinner className="h-7 w-7 text-brand-600" />
        </div>
      )}

      {/* ---- Error ---- */}
      {isError && <ErrorAlert message="ვიზიტების ჩატვირთვა ვერ მოხერხდა" />}

      {/* ---- მომავალი ვიზიტები ---- */}
      {!isLoading && !isError && (
        <>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-700">
              მომავალი ვიზიტები
            </h2>
            <Link
              to="/patient/appointments"
              className="text-sm font-medium text-brand-600 hover:text-brand-700"
            >
              ყველას ნახვა →
            </Link>
          </div>

          {upcoming.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 py-10 text-center">
              <p className="text-sm text-slate-400">მომავალი ვიზიტები არ გაქვთ</p>
              <Link to="/patient/appointments" className="btn-primary mt-4 inline-flex">
                ვიზიტის დაჯავშნა
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.map((appt) => (
                <div
                  key={appt.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3"
                >
                  <div>
                    <p className="font-medium text-slate-800">
                      {appt.doctor?.user?.name} {appt.doctor?.user?.surname}
                    </p>
                    <p className="text-xs text-slate-500">
                      {appt.doctor?.speciality ?? "—"} •{" "}
                      {appt.appointment_date_time ?? appt.appointment_date ?? appt.date ?? "—"}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_LABELS[appt.status]?.className}`}>
                    {STATUS_LABELS[appt.status]?.label ?? appt.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </DashboardShell>
  );
}

function StatCard({ label, value, color }) {
  const colors = {
    brand: "bg-brand-50 text-brand-700",
    blue: "bg-blue-50 text-blue-700",
    green: "bg-green-50 text-green-700",
  };
  return (
    <div className={`rounded-xl p-4 ${colors[color]}`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs font-medium opacity-80">{label}</p>
    </div>
  );
}