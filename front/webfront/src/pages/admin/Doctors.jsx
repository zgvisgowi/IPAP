import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getDoctors } from "../../api/doctors";
import { getDepartments } from "../../api/departments";
import { useAuthStore } from "../../store/authStore";
import DashboardShell from "../../components/layout/DashboardShell";
import { Spinner, ErrorAlert } from "../../components/ui/Feedback";

export default function Doctors() {
    const user = useAuthStore((s) => s.user);
    const [selectedDept, setSelectedDept] = useState("");

    const { data: doctors = [], isLoading, isError } = useQuery({
        queryKey: ["doctors"],
        queryFn: getDoctors,
    });

    const { data: departments = [] } = useQuery({
        queryKey: ["departments"],
        queryFn: getDepartments,
    });

    // ფილტრაცია client-side (API არ იღებს department_id პარამეტრს)
    const filtered = selectedDept
        ? doctors.filter((d) => String(d.department_id) === selectedDept)
        : doctors;

    return (
        <DashboardShell title="ექიმები" user={user}>
            {/* ---- ფილტრი ---- */}
            <div className="mb-6 flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <label htmlFor="dept-filter" className="text-sm font-medium text-slate-600">
                        დეპარტამენტი:
                    </label>
                    <select
                        id="dept-filter"
                        value={selectedDept}
                        onChange={(e) => setSelectedDept(e.target.value)}
                        className="field-input w-auto"
                    >
                        <option value="">ყველა</option>
                        {departments.map((dept) => (
                            <option key={dept.id} value={String(dept.id)}>
                                {dept.name}
                            </option>
                        ))}
                    </select>
                </div>
                <p className="ml-auto text-sm text-slate-500">
                    სულ: <span className="font-semibold text-slate-700">{filtered.length}</span>
                </p>
            </div>

            {/* ---- Loading ---- */}
            {isLoading && (
                <div className="flex justify-center py-12">
                    <Spinner className="h-7 w-7 text-brand-600" />
                </div>
            )}

            {/* ---- Error ---- */}
            {isError && <ErrorAlert message="ექიმების ჩატვირთვა ვერ მოხერხდა" />}

            {/* ---- ცხრილი ---- */}
            {!isLoading && !isError && (
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="px-4 py-3">სახელი</th>
                                <th className="px-4 py-3">სპეციალობა</th>
                                <th className="px-4 py-3">დეპარტამენტი</th>
                                <th className="px-4 py-3">ელ. ფოსტა</th>
                                <th className="px-4 py-3">ტელეფონი</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                                        ექიმები არ მოიძებნა
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((doctor) => (
                                    <tr key={doctor.id} className="hover:bg-slate-50">
                                        <td className="px-4 py-3 font-medium text-slate-800">
                                            {doctor.user.name} {doctor.user.surname}
                                        </td>
                                        <td className="px-4 py-3 text-slate-600">
                                            {doctor.speciality ?? "—"}
                                        </td>
                                        <td className="px-4 py-3 text-slate-600">
                                            {doctor.department?.name ?? "—"}
                                        </td>
                                        <td className="px-4 py-3 text-slate-600">
                                            {doctor.user.email}
                                        </td>
                                        <td className="px-4 py-3 text-slate-600">
                                            {doctor.user.contact_number ?? "—"}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </DashboardShell>
    );
}