import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { logoutRequest } from "../../api/auth";
import { ROLE_LABELS } from "../../utils/roles";

const NAV_ITEMS = {
  admin: [
    { to: "/admin", label: "მთავარი", icon: "⊞", end: true },
    { to: "/admin/departments", label: "დეპარტამენტები", icon: "🏥" },
    { to: "/admin/doctors", label: "ექიმები", icon: "👨‍⚕️" },
    { to: "/admin/patients", label: "პაციენტები", icon: "👥" },
    { to: "/admin/reports", label: "ანგარიშები", icon: "📄" },
    { to: "/admin/appointments", label: "ვიზიტები", icon: "📅" },
  ],
  doctor: [
    { to: "/doctor", label: "მთავარი", icon: "⊞", end: true },
    { to: "/doctor/appointments", label: "ვიზიტები", icon: "📅" },
    { to: "/doctor/patients", label: "პაციენტები", icon: "👥" },
    { to: "/doctor/reports", label: "ანგარიშები", icon: "📄" },
    { to: "/doctor/records", label: "ჩანაწერები", icon: "📋" },
  ],
  patient: [
    { to: "/patient", label: "მთავარი", icon: "⊞", end: true },
    { to: "/patient/appointments", label: "ვიზიტები", icon: "📅" },
    { to: "/patient/records", label: "ჩანაწერები", icon: "📋" },
    { to: "/patient/reports", label: "ანგარიშები", icon: "📄" },
    { to: "/patient/profile", label: "პროფილი", icon: "👤" },
  ],
};

export default function DashboardShell({ title, user, children }) {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const roleNames = user?.roles?.map((r) => r.name) ?? [];
  const primaryRole = roleNames.includes("admin")
    ? "admin"
    : roleNames.includes("doctor")
    ? "doctor"
    : "patient";

  const navItems = NAV_ITEMS[primaryRole] ?? [];

  const handleLogout = async () => {
    try {
      await logoutRequest();
    } catch {
      // მაინც გამოვდივართ
    } finally {
      logout();
      navigate("/login", { replace: true });
    }
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="flex min-h-screen bg-slate-50">

      {/* ======== MOBILE OVERLAY ======== */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* ======== SIDEBAR ======== */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-56 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-100 px-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
            +
          </div>
          <span className="text-sm font-bold leading-tight text-slate-800">
            კლინიკის <br /> მართვა
          </span>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-brand-50 text-brand-700"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`
                  }
                >
                  <span className="text-base">{item.icon}</span>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* User info + logout */}
        <div className="border-t border-slate-100 p-3">
          <div className="mb-2 rounded-lg bg-slate-50 px-3 py-2">
            <p className="truncate text-sm font-semibold text-slate-800">
              {user?.name} {user?.surname}
            </p>
            <p className="truncate text-xs text-slate-500">
              {roleNames.map((r) => ROLE_LABELS[r] ?? r).join(", ")}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            გასვლა →
          </button>
        </div>
      </aside>

      {/* ======== MAIN CONTENT ======== */}
      <div className="flex flex-1 flex-col lg:pl-56">

        {/* Top header */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          {/* Hamburger — მობილურზე ჩანს, desktop-ზე იმალება */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="მენიუ"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <h1 className="text-lg font-bold text-slate-900">{title}</h1>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}