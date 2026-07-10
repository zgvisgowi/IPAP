import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getMedicalReports, downloadMedicalReport } from "../../api/medicalReports";
import { getApiErrorMessage } from "../../api/axios";
import { useAuthStore } from "../../store/authStore";
import DashboardShell from "../../components/layout/DashboardShell";
import { Spinner, ErrorAlert } from "../../components/ui/Feedback";

export default function PatientReports() {
  const user = useAuthStore((s) => s.user);
  const [downloadingId, setDownloadingId] = useState(null);
  const [apiError, setApiError] = useState("");

  const { data: reports = [], isLoading, isError } = useQuery({
    queryKey: ["medical-reports"],
    queryFn: getMedicalReports,
  });

  const handleDownload = async (report) => {
    setDownloadingId(report.id);
    setApiError("");
    try {
      const response = await downloadMedicalReport(report.id);

      // blob-იდან ფაილის შექმნა და ავტომატური გადმოწერა
      const blob = new Blob([response.data], {
        type: response.headers["content-type"] ?? "application/octet-stream",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;

      // ფაილის სახელი header-იდან ან default
      const disposition = response.headers["content-disposition"];
      const filename = disposition
        ? disposition.split("filename=")[1]?.replace(/"/g, "")
        : `report-${report.id}.pdf`;

      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setApiError(getApiErrorMessage(error, "გადმოწერა ვერ მოხერხდა"));
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <DashboardShell title="სამედიცინო ანგარიშები" user={user}>
      <ErrorAlert message={apiError} />

      {/* ---- Loading ---- */}
      {isLoading && (
        <div className="flex justify-center py-12">
          <Spinner className="h-7 w-7 text-brand-600" />
        </div>
      )}

      {/* ---- Error ---- */}
      {isError && <ErrorAlert message="ანგარიშების ჩატვირთვა ვერ მოხერხდა" />}

      {/* ---- სია ---- */}
      {!isLoading && !isError && (
        <>
          <p className="mb-6 text-sm text-slate-500">
            სულ:{" "}
            <span className="font-semibold text-slate-700">{reports.length}</span>
          </p>

          {reports.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 py-10 text-center text-sm text-slate-400">
              სამედიცინო ანგარიშები არ მოიძებნა
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    {/* ფაილის იკონი */}
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-500">
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                        />
                      </svg>
                    </div>

                    <div>
                      <p className="font-medium text-slate-800">
                        {report.file_name ?? `ანგარიში #${report.id}`}
                      </p>
                      <p className="text-xs text-slate-400">
                        {report.doctor?.user?.name}{" "}
                        {report.doctor?.user?.surname} •{" "}
                        {report.created_at?.split("T")[0] ?? "—"}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDownload(report)}
                    disabled={downloadingId === report.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-brand-200 px-3 py-1.5 text-xs font-semibold text-brand-600 hover:bg-brand-50 disabled:opacity-60"
                  >
                    {downloadingId === report.id ? (
                      <Spinner className="h-3.5 w-3.5" />
                    ) : (
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                        />
                      </svg>
                    )}
                    გადმოწერა
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </DashboardShell>
  );
}