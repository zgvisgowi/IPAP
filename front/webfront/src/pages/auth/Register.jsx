import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "../../utils/validation";
import { registerRequest, fetchMe } from "../../api/auth";
import { getApiErrorMessage } from "../../api/axios";
import { useAuthStore } from "../../store/authStore";
import { ErrorAlert, Spinner } from "../../components/ui/Feedback";
import { roleHomePath } from "../../utils/roles";

const ROLE_OPTIONS = [
  { value: "patient", label: "პაციენტი" },
  { value: "doctor", label: "ექიმი" },
];

export default function Register() {
  const navigate = useNavigate();
  const loginSuccess = useAuthStore((s) => s.loginSuccess);

  const [selectedRole, setSelectedRole] = useState("patient");
  const [apiError, setApiError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: "patient" },
  });

  const handleRoleChange = (role) => {
    setSelectedRole(role);
    reset({ role });
  };

  const onSubmit = async (values) => {
    setApiError("");
    setIsSubmitting(true);
    try {
      const { access_token, refresh_token } = await registerRequest(values);
      useAuthStore.getState().setTokens({ accessToken: access_token, refreshToken: refresh_token });
      const user = await fetchMe();
      loginSuccess({ accessToken: access_token, refreshToken: refresh_token, user });
      navigate(roleHomePath(user), { replace: true });
    } catch (error) {
      setApiError(getApiErrorMessage(error, "რეგისტრაცია ვერ მოხერხდა"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-xl font-bold text-white">+</div>
          <h1 className="text-2xl font-bold text-slate-900">რეგისტრაცია</h1>
          <p className="mt-1 text-sm text-slate-500">შექმენით ანგარიში სისტემაში სამუშაოდ</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <ErrorAlert message={apiError} />

          <div className="mb-6">
            <span className="field-label">რეგისტრაციის ტიპი</span>
            <div className="grid grid-cols-2 gap-3">
              {ROLE_OPTIONS.map((opt) => (
                <button key={opt.value} type="button" onClick={() => handleRoleChange(opt.value)}
                  className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${selectedRole === opt.value
                      ? "border-brand-600 bg-brand-50 text-brand-700"
                      : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                    }`}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <input type="hidden" value={selectedRole} {...register("role")} />

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="name"
                label="სახელი"
                error={errors.name}
                inputProps={{ autoComplete: "given-name", ...register("name") }}
              />
              <Field
                id="surname"
                label="გვარი"
                error={errors.surname}
                inputProps={{ autoComplete: "family-name", ...register("surname") }}
              />
            </div>

            <Field
              id="contact_number"
              label="ტელეფონის ნომერი"
              error={errors.contact_number}
              inputProps={{ autoComplete: "tel", ...register("contact_number") }}
            />

            <Field id="email" label="ელ. ფოსტა" type="email" error={errors.email}
              inputProps={{ autoComplete: "email", ...register("email") }} />

            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="password" label="პაროლი" type="password" error={errors.password}
                inputProps={{ autoComplete: "new-password", ...register("password") }} />
              <Field id="password_confirmation" label="გაიმეორეთ პაროლი" type="password" error={errors.password_confirmation}
                inputProps={{ autoComplete: "new-password", ...register("password_confirmation") }} />
            </div>

            {selectedRole === "doctor" && (
              <div className="space-y-4 rounded-lg border border-brand-100 bg-brand-50/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">ექიმის ინფორმაცია</p>
                <Field id="speciality" label="სპეციალობა" error={errors.speciality}
                  inputProps={{ ...register("speciality") }} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="department_id" label="დეპარტამენტი (ID)" error={errors.department_id}
                    inputProps={{ ...register("department_id") }} />
                  <Field id="license_number" label="ლიცენზიის ნომერი" error={errors.license_number}
                    inputProps={{ ...register("license_number") }} />
                </div>
              </div>
            )}

            {selectedRole === "patient" && (
              <div className="space-y-4 rounded-lg border border-brand-100 bg-brand-50/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">პაციენტის ინფორმაცია</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="gender" className="field-label">სქესი</label>
                    <select id="gender" className={`field-input ${errors.gender ? "field-input-error" : ""}`}
                      defaultValue="" {...register("gender")}>
                      <option value="" disabled>აირჩიეთ</option>
                      <option value="male">მამრობითი</option>
                      <option value="female">მდედრობითი</option>
                    </select>
                    {errors.gender && <p className="field-error">{errors.gender.message}</p>}
                  </div>
                  <Field id="date_of_birth" label="დაბადების თარიღი" type="date" error={errors.date_of_birth}
                    inputProps={{ ...register("date_of_birth") }} />
                </div>
                <Field id="address" label="მისამართი" error={errors.address}
                  inputProps={{ ...register("address") }} />
                <Field id="personal_id" label="პირადი ნომერი" error={errors.personal_id}
                  inputProps={{ ...register("personal_id") }} />
              </div>
            )}

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
              {isSubmitting ? <Spinner /> : "რეგისტრაცია"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            უკვე გაქვთ ანგარიში?{" "}
            <Link to="/login" className="font-semibold text-brand-700 hover:text-brand-800">შესვლა</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({ id, label, type = "text", error, inputProps }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <input id={id} type={type} className={`field-input ${error ? "field-input-error" : ""}`} {...inputProps} />
      {error && <p className="field-error">{error.message}</p>}
    </div>
  );
}