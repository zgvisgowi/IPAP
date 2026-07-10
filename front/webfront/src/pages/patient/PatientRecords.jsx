import { useQuery } from "@tanstack/react-query";
import { getMedicalRecords } from "../../api/medicalRecords";
import { useAuthStore } from "../../store/authStore";
import DashboardShell from "../../components/layout/DashboardShell";
import { Spinner, ErrorAlert } from "../../components/ui/Feedback";

export default function PatientRecords() {
  const user = useAuthStore((s) => s.user);

  const { data: records = [], isLoading, isError } = useQuery({
    queryKey: ["medical-records"],
    queryFn: getMedicalRecords,
  });

  return (
    <DashboardShell title="სამედიცინო ჩანაწერები" user={user}>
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
          <p className="mb-6 text-sm text-slate-500">
            სულ:{" "}
            <span className="font-semibold text-slate-700">{records.length}</span>
          </p>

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
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                        ე
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          {record.doctor?.user?.name}{" "}
                          {record.doctor?.user?.surname}
                        </p>
                        <p className="text-xs text-slate-400">
                          {record.doctor?.speciality ?? "—"}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-slate-400">
                      {record.record_date ?? "—"}
                    </span>
                  </div>

                  <p className="text-sm text-slate-700">{record.record_details}</p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </DashboardShell>
  );
}