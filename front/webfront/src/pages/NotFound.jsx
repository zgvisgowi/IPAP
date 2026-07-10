import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 px-4 text-center">
      <p className="text-sm font-bold text-brand-600">404</p>
      <h1 className="text-2xl font-bold text-slate-900">გვერდი ვერ მოიძებნა</h1>
      <p className="max-w-sm text-sm text-slate-500">მისამართი, რომელზეც გადახვედით, არ არსებობს.</p>
      <Link to="/login" className="btn-primary mt-2">მთავარზე დაბრუნება</Link>
    </div>
  );
}