import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getPatients } from "../../api/patients";
import { useAuthStore } from "../../store/authStore";
import DashboardShell from "../../components/layout/DashboardShell";
import { Spinner, ErrorAlert } from "../../components/ui/Feedback";

export default function DoctorPatients() {
  const user = useAuthStore((s) => s.user);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const { data: patients = [], isLoading, isError } = useQuery({
    queryKey: ["patients", search],
    queryFn: () => getPatients(search),
  });

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
  };

  const handleClear = () => {
    setSearchInput("");
    setSearch("");
  };

  return (
    <DashboardShell title="პაციენტები" user={user}>
      {/* ---- ძებნა ---- */}
      <form onSubmit={handleSearch} className="mb-6 flex gap-3">
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="სახელი, გვარი ან პირადი ნომერი..."
          className="field-input max-w-sm"
        />
        <button type="submit" className="btn-primary">
          ძებნა
        </button>
        {search && (
          <button type="button" onClick={handleClear} className="btn-secondary">
            გასუფთავება
          </button>
        )}
        <p className="ml-auto self-center text-sm text-slate-500">
          სულ:{" "}
          <span className="font-semibold text-slate-700">{patients.length}</span>
        </p>
      </form>

      {/* ---- Loading ---- */}
      {isLoading && (
        <div className="flex justify-center py-12">
          <Spinner className="h-7 w-7 text-brand-600" />
        </div>
      )}

      {/* ---- Error ---- */}
      {isError && <ErrorAlert message="პაციენტების ჩატვირთვა ვერ მოხერხდა" />}

      {/* ---- ბარათები ---- */}
      {!isLoading && !isError && (
        <>
          {patients.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 py-10 text-center text-sm text-slate-400">
              {search ? "ძებნის შედეგი არ მოიძებნა" : "პაციენტები არ მოიძებნა"}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {patients.map((patient) => (
                <Link
                  key={patient.id}
                  to={`/doctor/patients/${patient.id}`}
                  className="rounded-xl border border-slate-200 p-4 hover:border-brand-300 hover:bg-brand-50/30 transition"
                >
                  {/* Avatar */}
                  <div className="mb-3 flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                      {patient.user?.name?.[0]?.toUpperCase() ?? "?"}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">
                        {patient.user?.name} {patient.user?.surname}
                      </p>
                      <p className="text-xs text-slate-500">
                        {patient.user?.email ?? "—"}
                      </p>
                    </div>
                  </div>

                  {/* ინფო */}
                  <div className="space-y-1 text-xs text-slate-500">
                    <p>
                      <span className="font-medium text-slate-600">პირადი ნომ.:</span>{" "}
                      {patient.personal_id ?? patient.user?.personal_id ?? "—"}
                    </p>
                    <p>
                      <span className="font-medium text-slate-600">სქესი:</span>{" "}
                      {patient.gender === "male"
                        ? "მამრობითი"
                        : patient.gender === "female"
                        ? "მდედრობითი"
                        : "—"}
                    </p>
                    <p>
                      <span className="font-medium text-slate-600">დაბ. თარიღი:</span>{" "}
                      {patient.date_of_birth ?? "—"}
                    </p>
                  </div>

                  <p className="mt-3 text-xs font-medium text-brand-600">
                    პროფილის ნახვა →
                  </p>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </DashboardShell>
  );
}