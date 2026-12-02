import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import ParkingLocations from './pages/ParkingLocations';
import ParkingSlots from './pages/ParkingSlots';
import BookParking from './pages/BookParking';
import MyBookings from './pages/MyBookings';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import AdminLocations from './pages/AdminLocations';
import AdminSlots from './pages/AdminSlots';
import AdminBookings from './pages/AdminBookings';
import AdminUsers from './pages/AdminUsers';
import AdminRevenue from './pages/AdminRevenue';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-navy-900"></div></div>;
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== 'ADMIN') return <Navigate to="/dashboard" />;
  return children;
};

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={user.role === 'ADMIN' ? '/admin' : '/dashboard'} /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />

      {/* User Routes */}
      <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout><UserDashboard /></DashboardLayout></ProtectedRoute>} />
      <Route path="/locations" element={<ProtectedRoute><DashboardLayout><ParkingLocations /></DashboardLayout></ProtectedRoute>} />
      <Route path="/locations/:id/slots" element={<ProtectedRoute><DashboardLayout><ParkingSlots /></DashboardLayout></ProtectedRoute>} />
      <Route path="/book" element={<ProtectedRoute><DashboardLayout><BookParking /></DashboardLayout></ProtectedRoute>} />
      <Route path="/my-bookings" element={<ProtectedRoute><DashboardLayout><MyBookings /></DashboardLayout></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><DashboardLayout><Profile /></DashboardLayout></ProtectedRoute>} />

      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute adminOnly><DashboardLayout><AdminDashboard /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/locations" element={<ProtectedRoute adminOnly><DashboardLayout><AdminLocations /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/slots" element={<ProtectedRoute adminOnly><DashboardLayout><AdminSlots /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/bookings" element={<ProtectedRoute adminOnly><DashboardLayout><AdminBookings /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute adminOnly><DashboardLayout><AdminUsers /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/revenue" element={<ProtectedRoute adminOnly><DashboardLayout><AdminRevenue /></DashboardLayout></ProtectedRoute>} />

      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}
