import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { PublicLayout } from './components/layout/PublicLayout.jsx';
import { ProtectedRoute } from './components/layout/ProtectedRoute.jsx';
import { ErrorBoundary } from './components/ui/ErrorBoundary.jsx';
import { LoadingState } from './components/ui/LoadingState.jsx';
import { PageSliderPage } from './pages/PageSliderPage.jsx';
import { AboutPage } from './pages/AboutPage.jsx';
import { ServicesPage } from './pages/ServicesPage.jsx';
import { PlansPage } from './pages/PlansPage.jsx';
import { TrainersPage } from './pages/TrainersPage.jsx';
import { GalleryPage } from './pages/GalleryPage.jsx';
import { ContactPage } from './pages/ContactPage.jsx';
import { AuthPage } from './pages/AuthPage.jsx';
import { RegisterMembershipPage } from './pages/RegisterMembershipPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';

const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage.jsx').then((m) => ({ default: m.AdminDashboardPage }))
);

export default function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route element={<PublicLayout hideFooter />}>
          <Route path="/" element={<PageSliderPage />} />
        </Route>
        <Route element={<PublicLayout />}>
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/plans" element={<PlansPage />} />
          <Route path="/trainers" element={<TrainersPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/register-membership" element={<RegisterMembershipPage />} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        </Route>
        <Route path="/login" element={<AuthPage initialMode="login" />} />
        <Route path="/signup" element={<AuthPage initialMode="signup" />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <Suspense
                fallback={
                  <div className="flex min-h-screen items-center justify-center bg-[#000000]">
                    <LoadingState label="Loading Admin Control Room..." />
                  </div>
                }
              >
                <AdminDashboardPage />
              </Suspense>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ErrorBoundary>
  );
}
