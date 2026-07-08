import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { Spinner } from "@/components/ui/Spinner";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LandingPage from "@/pages/LandingPage";
import NotFoundPage from "@/pages/NotFoundPage";
import LoginPage from "@/features/auth/components/LoginPage";
import RegisterPage from "@/features/auth/components/RegisterPage";
import DashboardHome from "@/features/dashboard/DashboardHome";
import ResumeAnalyzerPage from "@/features/resume/ResumeAnalyzerPage";
import CodingTrackerPage from "@/features/coding/CodingTrackerPage";
import JobApplicationsPage from "@/features/jobs/JobApplicationsPage";
import AiCoachPage from "@/features/ai-coach/AiCoachPage";
import SettingsPage from "@/features/settings/SettingsPage";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return <Spinner fullPage />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  const { bootstrap } = useAuth();

  useEffect(() => {
    bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardHome />} />
        <Route path="/resume" element={<ResumeAnalyzerPage />} />
        <Route path="/coding" element={<CodingTrackerPage />} />
        <Route path="/jobs" element={<JobApplicationsPage />} />
        <Route path="/ai-coach" element={<AiCoachPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
