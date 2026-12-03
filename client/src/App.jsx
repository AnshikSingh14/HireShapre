import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchCurrentUser } from "./features/auth/authSlice";
import { ToastProvider } from "./context/ToastContext";

import Navbar from "./components/common/Navbar";
import Footer from "./components/common/Footer";
import ProtectedRoute from "./components/common/ProtectedRoute";

// Public Pages
import HomePage from "./pages/public/HomePage";
import JobsPage from "./pages/public/JobsPage";
import JobDetailsPage from "./pages/public/JobDetailsPage";
import CompanyDetailsPage from "./pages/public/CompanyDetailsPage";

// Auth Pages
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage";
import AccountSettingsPage from "./pages/auth/AccountSettingsPage";

// Candidate Dashboard
import CandidateLayout from "./pages/candidate/CandidateLayout";
import CandidateOverview from "./pages/candidate/CandidateOverview";
import CandidateProfilePage from "./pages/candidate/CandidateProfilePage";
import SavedJobsPage from "./pages/candidate/SavedJobsPage";
import MyApplicationsPage from "./pages/candidate/MyApplicationsPage";
import CandidateInterviewsPage from "./pages/candidate/CandidateInterviewsPage";

// Recruiter Dashboard
import RecruiterLayout from "./pages/recruiter/RecruiterLayout";
import RecruiterOverview from "./pages/recruiter/RecruiterOverview";
import CompanyProfilePage from "./pages/recruiter/CompanyProfilePage";
import ManageJobsPage from "./pages/recruiter/ManageJobsPage";
import JobApplicantsPage from "./pages/recruiter/JobApplicantsPage";
import RecruiterInterviewsPage from "./pages/recruiter/RecruiterInterviewsPage";

// Admin Dashboard
import AdminLayout from "./pages/admin/AdminLayout";
import AdminOverview from "./pages/admin/AdminOverview";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminCompaniesPage from "./pages/admin/AdminCompaniesPage";
import AdminJobsPage from "./pages/admin/AdminJobsPage";
import AdminReportsPage from "./pages/admin/AdminReportsPage";

function App() {
  const dispatch = useDispatch();
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token) {
      dispatch(fetchCurrentUser());
    }
  }, [token, dispatch]);

  return (
    <ToastProvider>
      <BrowserRouter>
        <div className="d-flex flex-column min-vh-100">
          <Navbar />
          <div className="flex-grow-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/jobs" element={<JobsPage />} />
              <Route path="/jobs/:id" element={<JobDetailsPage />} />
              <Route path="/companies/:id" element={<CompanyDetailsPage />} />

              {/* Auth Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

              {/* Shared Protected Account Settings */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={["candidate", "recruiter", "admin"]} />
                }
              >
                <Route path="/account-settings" element={<AccountSettingsPage />} />
              </Route>

              {/* Candidate Nested Routes */}
              <Route element={<ProtectedRoute allowedRoles={["candidate"]} />}>
                <Route path="/candidate" element={<CandidateLayout />}>
                  <Route index element={<CandidateOverview />} />
                  <Route path="profile" element={<CandidateProfilePage />} />
                  <Route path="applications" element={<MyApplicationsPage />} />
                  <Route path="saved-jobs" element={<SavedJobsPage />} />
                  <Route path="interviews" element={<CandidateInterviewsPage />} />
                </Route>
              </Route>

              {/* Recruiter Nested Routes */}
              <Route element={<ProtectedRoute allowedRoles={["recruiter"]} />}>
                <Route path="/recruiter" element={<RecruiterLayout />}>
                  <Route index element={<RecruiterOverview />} />
                  <Route path="company" element={<CompanyProfilePage />} />
                  <Route path="jobs" element={<ManageJobsPage />} />
                  <Route
                    path="jobs/:jobId/applicants"
                    element={<JobApplicantsPage />}
                  />
                  <Route path="interviews" element={<RecruiterInterviewsPage />} />
                </Route>
              </Route>

              {/* Admin Nested Routes */}
              <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminOverview />} />
                  <Route path="users" element={<AdminUsersPage />} />
                  <Route path="companies" element={<AdminCompaniesPage />} />
                  <Route path="jobs" element={<AdminJobsPage />} />
                  <Route path="reports" element={<AdminReportsPage />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
