import { useQuery } from "@tanstack/react-query";
import { getDoctorAppointments } from "../../api/appointments";
import { useAuthStore } from "../../store/authStore";
import DashboardShell from "../../components/layout/DashboardShell";
import { Spinner, ErrorAlert } from "../../components/ui/Feedback";
import { Link } from "react-router-dom";
import { STATUS_LABELS, STATUS_OPTIONS } from "../../utils/constants";




export default function DoctorDashboard() {
  const user = useAuthStore((s) => s.user);

  const { data: appointments = [], isLoading, isError } = useQuery({
    queryKey: ["doctor-appointments"],
    queryFn: getDoctorAppointments,
  });

  // დღევანდელი თარიღი
  const today = new Date().toISOString().split("T")[0];

  const todayAppointments = appointments.filter((a) => {
    const date = a.appointment_date_time ?? a.appointment_date ?? a.date ?? "";
    return date.startsWith(today);
  });

  return (
    <DashboardShell title="დღევანდელი ვიზიტები" user={user}>
      {/* ---- სტატისტიკა ---- */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="დღეს სულ" value={todayAppointments.length} color="brand" />
        <StatCard
          label="მოლოდინში"
          value={todayAppointments.filter((a) => a.status === "pending").length}
          color="yellow"
        />
        <StatCard
          label="დადასტურებული"
          value={todayAppointments.filter((a) => a.status === "confirmed").length}
          color="blue"
        />
        <StatCard
          label="დასრულებული"
          value={todayAppointments.filter((a) => a.status === "completed").length}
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

      {/* ---- დღევანდელი სია ---- */}
      {!isLoading && !isError && (
        <>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-700">
              დღევანდელი ვიზიტები
            </h2>
            <Link
              to="/doctor/appointments"
              className="text-sm font-medium text-brand-600 hover:text-brand-700"
            >
              ყველას ნახვა →
            </Link>
          </div>

          {todayAppointments.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 py-10 text-center text-sm text-slate-400">
              დღეს ვიზიტები არ გაქვთ
            </div>
          ) : (
            <div className="space-y-3">
              {todayAppointments.map((appt) => (
                <Link
                  key={appt.id}
                  to={`/doctor/appointments/${appt.id}`}
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 hover:bg-slate-50"
                >
                  <div>
                    <p className="font-medium text-slate-800">
                      {appt.patient?.user?.name} {appt.patient?.user?.surname}
                    </p>
                    <p className="text-xs text-slate-500">
                      {(appt.appointment_date_time ?? a.appointment_date ?? "—").replace("T", " ").slice(0, 16)}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_LABELS[appt.status]?.className}`}>
                    {STATUS_LABELS[appt.status]?.label ?? appt.status}
                  </span>
                </Link>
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
    yellow: "bg-yellow-50 text-yellow-700",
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