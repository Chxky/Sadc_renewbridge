import { Routes, Route, Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import { useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import AppLayout from './components/AppLayout';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard/Dashboard';
import ScheduleManager from './components/ScheduleManager/ScheduleManager';
import InstallerManager from './components/InstallerManager/InstallerManager';
import FacilityTracker from './components/FacilityTracker/FacilityTracker';
import AlertManager from './components/AlertManager/AlertManager';
import Reports from './components/Reports/Reports';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <Spin size="large" style={{ display: 'block', marginTop: 200 }} />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return <Spin size="large" style={{ display: 'block', marginTop: 200 }} />;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route
            path="schedules"
            element={
              <AdminRoute>
                <ScheduleManager />
              </AdminRoute>
            }
          />
          <Route
            path="installers"
            element={
              <AdminRoute>
                <InstallerManager />
              </AdminRoute>
            }
          />
          <Route path="facilities" element={<FacilityTracker />} />
          <Route path="alerts" element={<AlertManager />} />
          <Route path="reports" element={<Reports />} />
          <Route path="*" element={
            <div style={{ textAlign: 'center', paddingTop: 100 }}>
              <h1 style={{ color: '#FF5252', fontSize: 48, fontFamily: 'Outfit' }}>404</h1>
              <p style={{ color: '#94A3B8', fontSize: 18 }}>Page not found</p>
            </div>
          } />
        </Route>
      </Routes>
    </ThemeProvider>
  );
}
