import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import ClinicStatus from "./pages/ClinicStatus";
import PatientLogin from "./pages/PatientLogin";
import PatientQueue from "./pages/PatientQueue";
import ThankYou from "./pages/ThankYou";
import "./styles.css";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/dashboard" element={<Dashboard />} />

      <Route path="/clinic-status/:clinicId" element={<ClinicStatus />} />
      <Route path="/patient-login/:clinicId" element={<PatientLogin />} />
      <Route path="/patient-queue/:queueEntryId" element={<PatientQueue />} />
      <Route path="/thank-you" element={<ThankYou />} />
    </Routes>
  );
}