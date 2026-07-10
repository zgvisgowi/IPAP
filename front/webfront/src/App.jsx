import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { useAuthStore } from "./store/authStore";
import { fetchMe } from "./api/auth";
import { roleHomePath } from "./utils/roles";

import ProtectedRoute from "./components/auth/ProtectedRoute";
import { FullScreenLoader } from "./components/ui/Feedback";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Unauthorized from "./pages/Unauthorized";
import NotFound from "./pages/NotFound";

import AdminDashboard from "./pages/admin/AdminDashboard";
import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import PatientDashboard from "./pages/patient/PatientDashboard";
import Departments from "./pages/admin/Departments";
import Doctors from "./pages/admin/Doctors";
import Patients from "./pages/admin/Patients";
import Appointments from "./pages/admin/Appointments";
import DoctorAppointments from "./pages/doctor/DoctorAppointments";
import AppointmentDetails from "./pages/doctor/AppointmentDetails";
import DoctorPatients from "./pages/doctor/DoctorPatients";
import DoctorPatientDetail from "./pages/doctor/DoctorPatientDetail";
import DoctorRecords from "./pages/doctor/DoctorRecords";
import DoctorReports from "./pages/doctor/DoctorReports";
// პაციენტი

import PatientAppointments from "./pages/patient/PatientAppointments";
import PatientRecords from "./pages/patient/PatientRecords";
import PatientReports from "./pages/patient/PatientReports";
import PatientProfile from "./pages/patient/PatientProfile";





export default function App() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const logout = useAuthStore((s) => s.logout);

  const [isBootstrapping, setIsBootstrapping] = useState(!!accessToken && !user);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        const freshUser = await fetchMe();
        if (!cancelled) setUser(freshUser);
      } catch {
        if (!cancelled) logout();
      } finally {
        if (!cancelled) setIsBootstrapping(false);
      }
    }

    if (accessToken && !user) {
      bootstrap();
    }

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isBootstrapping) {
    return <FullScreenLoader />;
  }

  return (
    <Routes>
      <Route path="/" element={
        accessToken ? <Navigate to={roleHomePath(user)} replace /> : <Navigate to="/login" replace />
      } />

      <Route path="/login" element={
        accessToken ? <Navigate to={roleHomePath(user)} replace /> : <Login />
      } />
      <Route path="/register" element={
        accessToken ? <Navigate to={roleHomePath(user)} replace /> : <Register />
      } />
      // admin block:
      <Route element={<ProtectedRoute roles={["admin"]} />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/departments" element={<Departments />} />
        <Route path="/admin/doctors" element={<Doctors />} />
        <Route path="/admin/patients" element={<Patients />} />
        <Route path="/admin/appointments" element={<Appointments />} />
      </Route>

      <Route element={<ProtectedRoute roles={["doctor"]} />}>
        <Route path="/doctor" element={<DoctorDashboard />} />
        <Route path="/doctor/appointments" element={<DoctorAppointments />} />
        <Route path="/doctor/appointments/:id" element={<AppointmentDetails />} />
        <Route path="/doctor/patients" element={<DoctorPatients />} />
        <Route path="/doctor/patients/:id" element={<DoctorPatientDetail />} />
        <Route path="/doctor/records" element={<DoctorRecords />} />
        <Route path="/doctor/reports" element={<DoctorReports />} />
      </Route>


      <Route element={<ProtectedRoute roles={["patient"]} />}>
        <Route path="/patient" element={<PatientDashboard />} />
        <Route path="/patient/appointments" element={<PatientAppointments />} />
        <Route path="/patient/records" element={<PatientRecords />} />
        <Route path="/patient/reports" element={<PatientReports />} />
        <Route path="/patient/profile" element={<PatientProfile />} />
      </Route>
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}