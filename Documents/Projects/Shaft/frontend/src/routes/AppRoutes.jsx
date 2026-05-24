import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';
import AppShell from '../components/layout/AppShell';
import Login from '../pages/Login';
import Profile from '../pages/Profile';

import DriverDashboard from '../pages/driver/Dashboard';
import RegisterPackage from '../pages/driver/RegisterPackage';
import DriverPackageDetail from '../pages/driver/PackageDetail';

import SupervisorDashboard from '../pages/supervisor/Dashboard';
import SupervisorPackages from '../pages/supervisor/Packages';
import SupervisorPackageDetail from '../pages/supervisor/PackageDetail';
import SupervisorFlags from '../pages/supervisor/Flags';

import ManagerDashboard from '../pages/manager/Dashboard';
import ManagerUsers from '../pages/manager/Users';
import ManagerBranches from '../pages/manager/Branches';
import ManagerPackages from '../pages/manager/Packages';
import ManagerPackageDetail from '../pages/manager/PackageDetail';
import ManagerReports from '../pages/manager/Reports';
import ManagerFlags from '../pages/manager/Flags';

function RootRedirect() {
  const { isAuthenticated, loading, dashboardPath } = useAuth();
  if (loading) return null;
  return <Navigate to={isAuthenticated ? dashboardPath : '/login'} replace />;
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<RootRedirect />} />

        <Route element={<ProtectedRoute roles={['driver']} />}>
          <Route path="/driver" element={<AppShell />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DriverDashboard />} />
            <Route path="packages" element={<SupervisorPackages />} />
            <Route path="packages/new" element={<RegisterPackage />} />
            <Route path="packages/:id" element={<DriverPackageDetail />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={['supervisor']} />}>
          <Route path="/supervisor" element={<AppShell />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<SupervisorDashboard />} />
            <Route path="packages" element={<SupervisorPackages />} />
            <Route path="packages/:id" element={<SupervisorPackageDetail />} />
            <Route path="flags" element={<SupervisorFlags />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={['manager']} />}>
          <Route path="/manager" element={<AppShell />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<ManagerDashboard />} />
            <Route path="users" element={<ManagerUsers />} />
            <Route path="branches" element={<ManagerBranches />} />
            <Route path="packages" element={<ManagerPackages />} />
            <Route path="packages/:id" element={<ManagerPackageDetail />} />
            <Route path="flags" element={<ManagerFlags />} />
            <Route path="reports" element={<ManagerReports />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
