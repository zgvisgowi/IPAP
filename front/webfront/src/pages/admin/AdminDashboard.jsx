import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getDepartments } from "../../api/departments";
import { getDoctors } from "../../api/doctors";
import { getPatients } from "../../api/patients";
import { useAuthStore } from "../../store/authStore";
import DashboardShell from "../../components/layout/DashboardShell";
import { Spinner } from "../../components/ui/Feedback";

export default function AdminDashboard() {
  const user = useAuthStore((s) => s.user);

  const { data: departments = [], isLoading: dLoading } = useQuery({
    queryKey: ["departments"],
    queryFn: getDepartments,
  });

  const { data: doctors = [], isLoading: drLoading } = useQuery({
    queryKey: ["doctors"],
    queryFn: getDoctors,
  });

  const { data: patients = [], isLoading: pLoading } = useQuery({
    queryKey: ["patients", ""],
    queryFn: () => getPatients(""),
  });

  const isLoading = dLoading || drLoading || pLoading;

  return (
    <DashboardShell title="მთავარი პანელი" user={user}>
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner className="h-7 w-7 text-brand-600" />
        </div>
      ) : (
        <>
          {/* ---- სტატისტიკის ბარათები ---- */}
          <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <StatCard
              label="დეპარტამენტები"
              value={departments.length}
              color="brand"
              to="/admin/departments"
            />
            <StatCard
              label="ექიმები"
              value={doctors.length}
              color="blue"
              to="/admin/doctors"
            />
            <StatCard
              label="პაციენტები"
              value={patients.length}
              color="green"
              to="/admin/patients"
            />
          </div>

          {/* ---- ბოლო დეპარტამენტები ---- */}
          <div className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-700">
                დეპარტამენტები
              </h2>
              <Link
                to="/admin/departments"
                className="text-xs font-medium text-brand-600 hover:text-brand-700"
              >
                ყველას ნახვა →
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {departments.slice(0, 4).map((dept) => (
                <div
                  key={dept.id}
                  className="rounded-xl border border-slate-200 px-4 py-3"
                >
                  <p className="font-medium text-slate-800">{dept.name}</p>
                  {dept.description && (
                    <p className="mt-0.5 text-xs text-slate-400 line-clamp-1">
                      {dept.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ---- ბოლო ექიმები ---- */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-700">
                ბოლო დამატებული ექიმები
              </h2>
              <Link
                to="/admin/doctors"
                className="text-xs font-medium text-brand-600 hover:text-brand-700"
              >
                ყველას ნახვა →
              </Link>
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">სახელი</th>
                    <th className="px-4 py-3">სპეციალობა</th>
                    <th className="px-4 py-3">დეპარტამენტი</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {doctors.slice(0, 5).map((doctor) => (
                    <tr key={doctor.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {doctor.user?.name} {doctor.user?.surname}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {doctor.speciality ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {doctor.department?.name ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  );
}

function StatCard({ label, value, color, to }) {
  const colors = {
    brand: "bg-brand-50 text-brand-700 border-brand-100",
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    green: "bg-green-50 text-green-700 border-green-100",
  };

  return (
    <Link
      to={to}
      className={`rounded-xl border p-5 transition hover:shadow-sm ${colors[color]}`}
    >
      <p className="text-3xl font-bold">{value}</p>
      <p className="mt-1 text-xs font-medium opacity-70">{label}</p>
    </Link>
  );
}