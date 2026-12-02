import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';
import { QuickSwitcherModal } from './components/QuickSwitcherModal';
import { NotificationToast } from './components/NotificationToast';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AccessDeniedGuard } from './components/AccessDeniedGuard';
import { GuestOnlyRoute, ProtectedRoute } from './components/RouteGuards';

// Lazy-loaded pages (code splitting for fast loading)
const LandingPage = lazy(() => import('./pages/LandingPage').then(m => ({ default: m.LandingPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then(m => ({ default: m.LoginPage })));
const SignupPage = lazy(() => import('./pages/SignupPage').then(m => ({ default: m.SignupPage })));
const SupervisorTeacherLogin = lazy(() => import('./pages/SupervisorTeacherLogin').then(m => ({ default: m.SupervisorTeacherLogin })));
const PasswordRecovery = lazy(() => import('./pages/PasswordRecovery').then(m => ({ default: m.PasswordRecovery })));
const PendingApprovalPage = lazy(() => import('./pages/PendingApprovalPage').then(m => ({ default: m.PendingApprovalPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

const StudentDashboard = lazy(() => import('./pages/StudentDashboard').then(m => ({ default: m.StudentDashboard })));
const TeacherDashboard = lazy(() => import('./pages/TeacherDashboard').then(m => ({ default: m.TeacherDashboard })));
const ParentDashboard = lazy(() => import('./pages/ParentDashboard').then(m => ({ default: m.ParentDashboard })));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard').then(m => ({ default: m.AdminDashboard })));

const SmartAssessmentResult = lazy(() => import('./pages/SmartAssessmentResult').then(m => ({ default: m.SmartAssessmentResult })));
const LiveChallengeArena = lazy(() => import('./pages/LiveChallengeArena').then(m => ({ default: m.LiveChallengeArena })));
const GradeLevelSelection = lazy(() => import('./pages/GradeLevelSelection').then(m => ({ default: m.GradeLevelSelection })));
const RecordsManagement = lazy(() => import('./pages/RecordsManagement').then(m => ({ default: m.RecordsManagement })));
const AcademicReports = lazy(() => import('./pages/AcademicReports').then(m => ({ default: m.AcademicReports })));
const InteractiveProblemSolving = lazy(() => import('./pages/InteractiveProblemSolving').then(m => ({ default: m.InteractiveProblemSolving })));
const ProfileAndSettings = lazy(() => import('./pages/ProfileAndSettings').then(m => ({ default: m.ProfileAndSettings })));
const KeyboardSymbolsManagement = lazy(() => import('./pages/KeyboardSymbolsManagement').then(m => ({ default: m.KeyboardSymbolsManagement })));
const ParentTeacherFollowupReport = lazy(() => import('./pages/ParentTeacherFollowupReport').then(m => ({ default: m.ParentTeacherFollowupReport })));
const CurriculumAndUnits = lazy(() => import('./pages/CurriculumAndUnits').then(m => ({ default: m.CurriculumAndUnits })));
const LogoBranding = lazy(() => import('./pages/LogoBranding').then(m => ({ default: m.LogoBranding })));

const PageLoader = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '55vh',
    flexDirection: 'column',
    gap: '16px'
  }}>
    <div style={{
      width: '44px',
      height: '44px',
      border: '3px solid rgba(20, 184, 166, 0.2)',
      borderTopColor: 'var(--primary)',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite'
    }} />
    <div style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: '700' }}>
      جاري تحميل الواجهة التفاعلية...
    </div>
  </div>
);

const PendingApprovalGuard = ({ children }) => {
  const { authLoading, isAuthenticated, accountStatus } = useAuth();
  if (authLoading) return <PageLoader />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (accountStatus === 'active') return <Navigate to="/" replace />;
  return children;
};

const AppShell = () => {
  const location = useLocation();
  const { isAuthenticated, role, accountStatus } = useAuth();

  const isAuthPage = ['/login', '/signup', '/forgot-password', '/admin/login', '/pending-approval'].includes(location.pathname);
  const showSidebar = isAuthenticated && role !== 'guest' && accountStatus === 'active' && !isAuthPage && location.pathname !== '/';

  return (
    <div className="app-container">
      {showSidebar && <Sidebar />}
      <main className="main-content">
        <div className="page-wrapper">
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />

                <Route
                  path="/login"
                  element={
                    <GuestOnlyRoute>
                      <LoginPage />
                    </GuestOnlyRoute>
                  }
                />
                <Route
                  path="/admin/login"
                  element={
                    <GuestOnlyRoute>
                      <SupervisorTeacherLogin />
                    </GuestOnlyRoute>
                  }
                />
                <Route
                  path="/signup"
                  element={
                    <GuestOnlyRoute>
                      <SignupPage />
                    </GuestOnlyRoute>
                  }
                />
                <Route path="/forgot-password" element={<PasswordRecovery />} />

                <Route
                  path="/pending-approval"
                  element={
                    <PendingApprovalGuard>
                      <PendingApprovalPage />
                    </PendingApprovalGuard>
                  }
                />

                {/* Student Protected Routes */}
                <Route path="/student" element={<Navigate to="/student/dashboard" replace />} />
                <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
                <Route path="/student/curriculum" element={<ProtectedRoute allowedRoles={['student']}><CurriculumAndUnits /></ProtectedRoute>} />
                <Route path="/student/grades" element={<ProtectedRoute allowedRoles={['student']}><GradeLevelSelection /></ProtectedRoute>} />
                <Route path="/student/practice" element={<ProtectedRoute allowedRoles={['student']}><InteractiveProblemSolving /></ProtectedRoute>} />
                <Route path="/student/symbols" element={<ProtectedRoute allowedRoles={['student']}><KeyboardSymbolsManagement /></ProtectedRoute>} />
                <Route path="/student/challenges" element={<ProtectedRoute allowedRoles={['student']}><LiveChallengeArena /></ProtectedRoute>} />
                <Route path="/student/assessments" element={<ProtectedRoute allowedRoles={['student']}><SmartAssessmentResult /></ProtectedRoute>} />
                <Route path="/student/profile" element={<ProtectedRoute allowedRoles={['student']}><ProfileAndSettings /></ProtectedRoute>} />

                {/* Teacher Protected Routes */}
                <Route path="/teacher" element={<Navigate to="/teacher/dashboard" replace />} />
                <Route path="/teacher/dashboard" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />
                <Route path="/teacher/lessons" element={<ProtectedRoute allowedRoles={['teacher']}><CurriculumAndUnits /></ProtectedRoute>} />
                <Route path="/teacher/records" element={<ProtectedRoute allowedRoles={['teacher']}><RecordsManagement /></ProtectedRoute>} />
                <Route path="/teacher/reports" element={<ProtectedRoute allowedRoles={['teacher']}><AcademicReports /></ProtectedRoute>} />
                <Route path="/teacher/followup" element={<ProtectedRoute allowedRoles={['teacher']}><ParentTeacherFollowupReport /></ProtectedRoute>} />
                <Route path="/teacher/profile" element={<ProtectedRoute allowedRoles={['teacher']}><ProfileAndSettings /></ProtectedRoute>} />

                {/* Parent Protected Routes */}
                <Route path="/parent" element={<Navigate to="/parent/dashboard" replace />} />
                <Route path="/parent/dashboard" element={<ProtectedRoute allowedRoles={['parent']}><ParentDashboard /></ProtectedRoute>} />
                <Route path="/parent/reports" element={<ProtectedRoute allowedRoles={['parent']}><ParentTeacherFollowupReport /></ProtectedRoute>} />
                <Route path="/parent/assessments" element={<ProtectedRoute allowedRoles={['parent']}><SmartAssessmentResult /></ProtectedRoute>} />
                <Route path="/parent/settings" element={<ProtectedRoute allowedRoles={['parent']}><ProfileAndSettings /></ProtectedRoute>} />

                {/* Admin Protected Routes */}
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
                <Route path="/admin/records" element={<ProtectedRoute allowedRoles={['admin']}><RecordsManagement /></ProtectedRoute>} />
                <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><AcademicReports /></ProtectedRoute>} />
                <Route path="/admin/symbols" element={<ProtectedRoute allowedRoles={['admin']}><KeyboardSymbolsManagement /></ProtectedRoute>} />
                <Route path="/admin/branding" element={<ProtectedRoute allowedRoles={['admin']}><LogoBranding /></ProtectedRoute>} />
                <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={['admin']}><ProfileAndSettings /></ProtectedRoute>} />

                {/* Security & 404 Routes */}
                <Route path="/unauthorized" element={<AccessDeniedGuard />} />
                <Route path="/404" element={<NotFoundPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </div>
        <Footer />
      </main>
      <QuickSwitcherModal />
      <NotificationToast />
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppProvider>
            <Navbar />
            <AppShell />
          </AppProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
