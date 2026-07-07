import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';
import ApplyLeave from './pages/ApplyLeave';
import MyLeaves from './pages/MyLeaves';
import Profile from './pages/Profile';
import AdminEmployees from './pages/AdminEmployees';
import AdminLeaves from './pages/AdminLeaves';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const DashboardLayout = ({ children }) => (
  <div className="flex min-h-screen bg-gray-50">
    <Sidebar />
    <main className="flex-1 overflow-auto">
      {children}
    </main>
  </div>
);

const AppRoutes = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner w-12 h-12"></div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />

      {/* Protected Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <DashboardLayout>
            {user?.role === 'admin' ? <AdminDashboard /> : <EmployeeDashboard />}
          </DashboardLayout>
        </ProtectedRoute>
      } />

      {/* Admin Routes */}
      <Route path="/admin/dashboard" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <DashboardLayout><AdminDashboard /></DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/employees" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <DashboardLayout><AdminEmployees /></DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/leaves" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <DashboardLayout><AdminLeaves /></DashboardLayout>
        </ProtectedRoute>
      } />

      {/* Employee Routes */}
      <Route path="/employee/dashboard" element={
        <ProtectedRoute allowedRoles={['employee']}>
          <DashboardLayout><EmployeeDashboard /></DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/employee/apply-leave" element={
        <ProtectedRoute allowedRoles={['employee']}>
          <DashboardLayout><ApplyLeave /></DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/employee/my-leaves" element={
        <ProtectedRoute allowedRoles={['employee']}>
          <DashboardLayout><MyLeaves /></DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/employee/profile" element={
        <ProtectedRoute allowedRoles={['employee']}>
          <DashboardLayout><Profile /></DashboardLayout>
        </ProtectedRoute>
      } />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/dashboard" />} />
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
        <ToastContainer position="top-right" autoClose={3000} />
      </AuthProvider>
    </Router>
  );
};

export default App;