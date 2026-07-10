// src/pages/Unauthorized.jsx
import { Link } from "react-router-dom";

export default function Unauthorized() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 px-4 text-center">
      <p className="text-sm font-bold text-brand-600">403</p>
      <h1 className="text-2xl font-bold text-slate-900">წვდომა შეზღუდულია</h1>
      <p className="max-w-sm text-sm text-slate-500">თქვენ არ გაქვთ ამ გვერდის ნახვის უფლება.</p>
      <Link to="/login" className="btn-primary mt-2">დაბრუნება</Link>
    </div>
  );
}