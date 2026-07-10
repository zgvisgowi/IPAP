import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "../../utils/validation";
import { loginRequest, fetchMe } from "../../api/auth";
import { getApiErrorMessage } from "../../api/axios";
import { useAuthStore } from "../../store/authStore";
import { ErrorAlert, Spinner } from "../../components/ui/Feedback";
import { roleHomePath } from "../../utils/roles";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const loginSuccess = useAuthStore((s) => s.loginSuccess);

  const [apiError, setApiError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values) => {
    setApiError("");
    setIsSubmitting(true);
    try {
      const { access_token, refresh_token } = await loginRequest(values);

      useAuthStore.getState().setTokens({
        accessToken: access_token,
        refreshToken: refresh_token,
      });

      const user = await fetchMe();
      loginSuccess({ accessToken: access_token, refreshToken: refresh_token, user });

      const redirectTo = location.state?.from?.pathname || roleHomePath(user);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setApiError(getApiErrorMessage(error, "ავტორიზაცია ვერ მოხერხდა"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-xl font-bold text-white">+</div>
          <h1 className="text-2xl font-bold text-slate-900">საავადმყოფოს მართვის სისტემა</h1>
          <p className="mt-1 text-sm text-slate-500">გაიარეთ ავტორიზაცია სისტემაში შესასვლელად</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <ErrorAlert message={apiError} />

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
              <label htmlFor="email" className="field-label">ელ. ფოსტა</label>
              <input id="email" type="email" autoComplete="email"
                className={`field-input ${errors.email ? "field-input-error" : ""}`}
                placeholder="name@example.com" {...register("email")} />
              {errors.email && <p className="field-error">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="password" className="field-label">პაროლი</label>
              <input id="password" type="password" autoComplete="current-password"
                className={`field-input ${errors.password ? "field-input-error" : ""}`}
                placeholder="••••••••" {...register("password")} />
              {errors.password && <p className="field-error">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
              {isSubmitting ? <Spinner /> : "შესვლა"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            არ გაქვთ ანგარიში?{" "}
            <Link to="/register" className="font-semibold text-brand-700 hover:text-brand-800">დარეგისტრირდით</Link>
          </p>
        </div>
      </div>
    </div>
  );
}