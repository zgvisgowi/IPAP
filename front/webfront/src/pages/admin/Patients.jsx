import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPatients } from "../../api/patients";
import { useAuthStore } from "../../store/authStore";
import DashboardShell from "../../components/layout/DashboardShell";
import { Spinner, ErrorAlert } from "../../components/ui/Feedback";

export default function Patients() {
  const user = useAuthStore((s) => s.user);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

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
          სულ: <span className="font-semibold text-slate-700">{patients.length}</span>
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

      {/* ---- ცხრილი ---- */}
      {!isLoading && !isError && (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">სახელი</th>
                <th className="px-4 py-3">პირადი ნომერი</th>
                <th className="px-4 py-3">ელ. ფოსტა</th>
                <th className="px-4 py-3">ტელეფონი</th>
                <th className="px-4 py-3">სქესი</th>
                <th className="px-4 py-3">დაბადების თარიღი</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {patients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    {search ? "ძებნის შედეგი არ მოიძებნა" : "პაციენტები არ მოიძებნა"}
                  </td>
                </tr>
              ) : (
                patients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {patient.user?.name} {patient.user?.surname}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {patient.personal_id ?? patient.user?.personal_id ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {patient.user?.email ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {patient.user?.contact_number ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {patient.gender === "male"
                        ? "მამრობითი"
                        : patient.gender === "female"
                        ? "მდედრობითი"
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {patient.date_of_birth ?? "—"}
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