import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { getPatient, updatePatient } from "../../api/patients";
import { getApiErrorMessage } from "../../api/axios";
import { useAuthStore } from "../../store/authStore";
import DashboardShell from "../../components/layout/DashboardShell";
import { Spinner, ErrorAlert } from "../../components/ui/Feedback";

const profileSchema = z.object({
  name: z.string().min(2, "სახელი სავალდებულოა"),
  surname: z.string().min(2, "გვარი სავალდებულოა"),
  contact_number: z.string().min(9, "შეიყვანეთ სწორი ნომერი").optional().or(z.literal("")),
  address: z.string().min(2, "მისამართი სავალდებულოა"),
  date_of_birth: z.string().min(1, "დაბადების თარიღი სავალდებულოა"),
  gender: z.enum(["male", "female"], {
    error: () => "აირჩიეთ სქესი",
  }),
});

export default function PatientProfile() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const queryClient = useQueryClient();

  // პაციენტის ID user ობიექტიდან
  const patientId = user?.patient?.id ?? user?.id;

  const { data: patient, isLoading, isError } = useQuery({
    queryKey: ["patient", patientId],
    queryFn: () => getPatient(patientId),
    enabled: !!patientId,
  });

  const updateMutation = useMutation({
    mutationFn: (values) => updatePatient(patientId, values),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["patient", patientId] });
      // auth store-შიც განვაახლოთ სახელი/გვარი
      setUser({
        ...user,
        name: updated.user?.name ?? user.name,
        surname: updated.user?.surname ?? user.surname,
      });
    },
    onError: () => {},
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
  });

  // ფორმის შევსება API მონაცემებით
  useEffect(() => {
    if (patient) {
      reset({
        name: patient.user?.name ?? "",
        surname: patient.user?.surname ?? "",
        contact_number: patient.user?.contact_number ?? "",
        address: patient.address ?? "",
        date_of_birth: patient.date_of_birth ?? "",
        gender: patient.gender ?? "male",
      });
    }
  }, [patient, reset]);

  const onSubmit = (values) => {
    updateMutation.mutate(values);
  };

  if (isLoading) {
    return (
      <DashboardShell title="ჩემი პროფილი" user={user}>
        <div className="flex justify-center py-12">
          <Spinner className="h-7 w-7 text-brand-600" />
        </div>
      </DashboardShell>
    );
  }

  if (isError || !patient) {
    return (
      <DashboardShell title="ჩემი პროფილი" user={user}>
        <ErrorAlert message="პროფილის ჩატვირთვა ვერ მოხერხდა" />
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="ჩემი პროფილი" user={user}>
      <div className="mx-auto max-w-lg">
        {/* ---- Avatar ---- */}
        <div className="mb-8 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-2xl font-bold text-brand-700">
            {patient.user?.name?.[0]?.toUpperCase() ?? "?"}
          </div>
          <div>
            <p className="text-lg font-bold text-slate-800">
              {patient.user?.name} {patient.user?.surname}
            </p>
            <p className="text-sm text-slate-500">{patient.user?.email}</p>
          </div>
        </div>

        {/* ---- წარმატების შეტყობინება ---- */}
        {updateMutation.isSuccess && (
          <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
            პროფილი წარმატებით განახლდა ✓
          </div>
        )}

        {/* ---- შეცდომა ---- */}
        {updateMutation.isError && (
          <ErrorAlert
            message={getApiErrorMessage(
              updateMutation.error,
              "განახლება ვერ მოხერხდა"
            )}
          />
        )}

        {/* ---- ფორმა ---- */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="name"
              label="სახელი"
              error={errors.name}
              inputProps={{ ...register("name") }}
            />
            <Field
              id="surname"
              label="გვარი"
              error={errors.surname}
              inputProps={{ ...register("surname") }}
            />
          </div>

          <Field
            id="contact_number"
            label="ტელეფონის ნომერი"
            error={errors.contact_number}
            inputProps={{ ...register("contact_number") }}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="gender" className="field-label">
                სქესი
              </label>
              <select
                id="gender"
                className={`field-input ${errors.gender ? "field-input-error" : ""}`}
                {...register("gender")}
              >
                <option value="male">მამრობითი</option>
                <option value="female">მდედრობითი</option>
              </select>
              {errors.gender && (
                <p className="field-error">{errors.gender.message}</p>
              )}
            </div>
            <Field
              id="date_of_birth"
              label="დაბადების თარიღი"
              type="date"
              error={errors.date_of_birth}
              inputProps={{ ...register("date_of_birth") }}
            />
          </div>

          <Field
            id="address"
            label="მისამართი"
            error={errors.address}
            inputProps={{ ...register("address") }}
          />

          {/* read-only ველები */}
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              შეუცვლელი ინფორმაცია
            </p>
            <InfoRow label="ელ. ფოსტა" value={patient.user?.email ?? "—"} />
            <InfoRow
              label="პირადი ნომ."
              value={patient.personal_id ?? patient.user?.personal_id ?? "—"}
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={updateMutation.isPending || !isDirty}
              className="btn-primary"
            >
              {updateMutation.isPending ? <Spinner /> : "შენახვა"}
            </button>
          </div>
        </form>
      </div>
    </DashboardShell>
  );
}

function Field({ id, label, type = "text", error, inputProps }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input
        id={id}
        type={type}
        className={`field-input ${error ? "field-input-error" : ""}`}
        {...inputProps}
      />
      {error && <p className="field-error">{error.message}</p>}
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex gap-2 text-sm">
      <span className="w-24 shrink-0 font-medium text-slate-500">{label}:</span>
      <span className="text-slate-600">{value}</span>
    </div>
  );
}