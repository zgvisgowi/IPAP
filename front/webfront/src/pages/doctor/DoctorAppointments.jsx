import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getDoctorAppointments, updateAppointmentStatus } from "../../api/appointments";
import { getApiErrorMessage } from "../../api/axios";
import { useAuthStore } from "../../store/authStore";
import DashboardShell from "../../components/layout/DashboardShell";
import { Spinner, ErrorAlert } from "../../components/ui/Feedback";
import { STATUS_LABELS, STATUS_OPTIONS } from "../../utils/constants";



export default function DoctorAppointments() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [apiError, setApiError] = useState("");
  const [changingStatus, setChangingStatus] = useState(null);

  const { data: appointments = [], isLoading, isError } = useQuery({
    queryKey: ["doctor-appointments"],
    queryFn: getDoctorAppointments,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => updateAppointmentStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["doctor-appointments"] });
      setChangingStatus(null);
    },
    onError: (error) => {
      setApiError(getApiErrorMessage(error, "სტატუსის შეცვლა ვერ მოხერხდა"));
    },
  });

  // client-side ფილტრაცია
  const filtered = appointments.filter((a) => {
    const date = a.appointment_date_time ?? a.appointment_date ?? a.date ?? "";
    const matchStatus = statusFilter ? a.status === statusFilter : true;
    const matchDate = dateFilter ? date.startsWith(dateFilter) : true;
    return matchStatus && matchDate;
  });

  return (
    <DashboardShell title="ჩემი ვიზიტები" user={user}>
      {/* ---- ფილტრები ---- */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="field-input w-auto"
        >
          <option value="">ყველა სტატუსი</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s].label}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="field-input w-auto"
        />

        {(statusFilter || dateFilter) && (
          <button
            onClick={() => { setStatusFilter(""); setDateFilter(""); }}
            className="btn-secondary"
          >
            გასუფთავება
          </button>
        )}

        <p className="ml-auto text-sm text-slate-500">
          სულ: <span className="font-semibold text-slate-700">{filtered.length}</span>
        </p>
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

      {/* ---- ცხრილი ---- */}
      {!isLoading && !isError && (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">პაციენტი</th>
                <th className="px-4 py-3">თარიღი</th>
                <th className="px-4 py-3">სტატუსი</th>
                <th className="px-4 py-3 text-right">მოქმედება</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                    ვიზიტები არ მოიძებნა
                  </td>
                </tr>
              ) : (
                filtered.map((appt) => (
                  <tr key={appt.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {appt.patient?.user?.name} {appt.patient?.user?.surname}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {(appt.appointment_date_time ?? appt.appointment_date ?? "—")
                        .replace("T", " ")
                        .slice(0, 16)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_LABELS[appt.status]?.className}`}>
                        {STATUS_LABELS[appt.status]?.label ?? appt.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* სტატუსის შეცვლა */}
                        {changingStatus === appt.id ? (
                          <>
                            <select
                              className="field-input w-auto text-xs"
                              defaultValue={appt.status}
                              onChange={(e) =>
                                statusMutation.mutate({
                                  id: appt.id,
                                  status: e.target.value,
                                })
                              }
                            >
                              {STATUS_OPTIONS.map((s) => (
                                <option key={s} value={s}>
                                  {STATUS_LABELS[s].label}
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() => setChangingStatus(null)}
                              className="text-xs text-slate-400 hover:text-slate-600"
                            >
                              გაუქმება
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => setChangingStatus(appt.id)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                          >
                            სტატუსი
                          </button>
                        )}
                        {/* დეტალების ნახვა */}
                        <Link
                          to={`/doctor/appointments/${appt.id}`}
                          className="rounded-lg border border-brand-200 px-3 py-1.5 text-xs font-semibold text-brand-600 hover:bg-brand-50"
                        >
                          დეტალები
                        </Link>
                      </div>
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