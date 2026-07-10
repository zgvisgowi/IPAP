import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getDoctorAppointmentsById,
  getPatientAppointmentsById,
  updateAppointmentStatus,
} from "../../api/appointments";
import { getDoctors } from "../../api/doctors";
import { getPatients } from "../../api/patients";
import { getApiErrorMessage } from "../../api/axios";
import { useAuthStore } from "../../store/authStore";
import DashboardShell from "../../components/layout/DashboardShell";
import { Spinner, ErrorAlert } from "../../components/ui/Feedback";
import { STATUS_LABELS, STATUS_OPTIONS } from "../../utils/constants";

export default function Appointments() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const [filterType, setFilterType] = useState("doctor");
  const [selectedId, setSelectedId] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [apiError, setApiError] = useState("");
  const [changingStatus, setChangingStatus] = useState(null);

  const { data: doctors = [] } = useQuery({
    queryKey: ["doctors"],
    queryFn: getDoctors,
  });

  const { data: patients = [] } = useQuery({
    queryKey: ["patients", ""],
    queryFn: () => getPatients(""),
  });

  const { data: appointments = [], isLoading, isError } = useQuery({
    queryKey: ["admin-appointments", filterType, selectedId],
    queryFn: () =>
      filterType === "doctor"
        ? getDoctorAppointmentsById(selectedId)
        : getPatientAppointmentsById(selectedId),
    enabled: !!selectedId,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => updateAppointmentStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin-appointments", filterType, selectedId],
      });
      setChangingStatus(null);
      setApiError("");
    },
    onError: (error) => {
      setApiError(getApiErrorMessage(error, "სტატუსის შეცვლა ვერ მოხერხდა"));
    },
  });

  const filtered = statusFilter
    ? appointments.filter((a) => a.status === statusFilter)
    : appointments;

  const handleFilterTypeChange = (type) => {
    setFilterType(type);
    setSelectedId("");
    setStatusFilter("");
    setApiError("");
  };

  return (
    <DashboardShell title="ვიზიტები" user={user}>
      {/* ---- toggle: ექიმი / პაციენტი ---- */}
      <div className="mb-4 flex gap-3">
        <button
          onClick={() => handleFilterTypeChange("doctor")}
          className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
            filterType === "doctor"
              ? "border-brand-600 bg-brand-50 text-brand-700"
              : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          ექიმის მიხედვით
        </button>
        <button
          onClick={() => handleFilterTypeChange("patient")}
          className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
            filterType === "patient"
              ? "border-brand-600 bg-brand-50 text-brand-700"
              : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          პაციენტის მიხედვით
        </button>
      </div>

      {/* ---- select + სტატუსის ფილტრი ---- */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="field-input w-auto"
        >
          <option value="">
            {filterType === "doctor" ? "აირჩიეთ ექიმი" : "აირჩიეთ პაციენტი"}
          </option>
          {filterType === "doctor"
            ? doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.user?.name} {d.user?.surname}
                </option>
              ))
            : patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.user?.name} {p.user?.surname}
                </option>
              ))}
        </select>

        {selectedId && (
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
        )}

        {selectedId && (
          <p className="ml-auto text-sm text-slate-500">
            სულ:{" "}
            <span className="font-semibold text-slate-700">{filtered.length}</span>
          </p>
        )}
      </div>

      <ErrorAlert message={apiError} />

      {/* ---- placeholder ---- */}
      {!selectedId && (
        <div className="rounded-lg border border-dashed border-slate-300 py-12 text-center text-sm text-slate-400">
          აირჩიეთ ექიმი ან პაციენტი ვიზიტების სანახავად
        </div>
      )}

      {/* ---- Loading ---- */}
      {selectedId && isLoading && (
        <div className="flex justify-center py-12">
          <Spinner className="h-7 w-7 text-brand-600" />
        </div>
      )}

      {/* ---- Error ---- */}
      {selectedId && isError && (
        <ErrorAlert message="ვიზიტების ჩატვირთვა ვერ მოხერხდა" />
      )}

      {/* ---- ცხრილი ---- */}
      {selectedId && !isLoading && !isError && (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">პაციენტი</th>
                <th className="px-4 py-3">ექიმი</th>
                <th className="px-4 py-3">თარიღი</th>
                <th className="px-4 py-3">სტატუსი</th>
                <th className="px-4 py-3 text-right">მოქმედება</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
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
                      {appt.doctor?.user?.name} {appt.doctor?.user?.surname}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {appt.appointment_date_time ?? appt.appointment_date ?? appt.date ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          STATUS_LABELS[appt.status]?.className
                        }`}
                      >
                        {STATUS_LABELS[appt.status]?.label ?? appt.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {changingStatus === appt.id ? (
                        <div className="flex items-center justify-end gap-2">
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
                        </div>
                      ) : (
                        <button
                          onClick={() => setChangingStatus(appt.id)}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                        >
                          სტატუსი
                        </button>
                      )}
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