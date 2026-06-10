import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Home from './pages/Home';
import Boats from './pages/Boats';
import BoatDetail from './pages/BoatDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import MyReservations from './pages/MyReservations';
import MyReservationDetail from './pages/MyReservationDetail';
import PaymentPage from './pages/PaymentPage';
import MyPayments from './pages/MyPayments';
import MyReviews from './pages/MyReviews';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import SearchResults from './pages/SearchResults';
import NotFound from './pages/NotFound';
import About from './pages/About';
import Contact from './pages/Contact';
import Terms from './pages/Terms';
import FAQ from './pages/FAQ';

import AdminDashboard from './pages/admin/Dashboard';
import AdminBoats from './pages/admin/Boats';
import AdminBoatForm from './pages/admin/BoatForm';
import AdminBookingDetail from './pages/admin/BookingDetail';
import AdminBookings from './pages/admin/Bookings';
import AdminReviews from './pages/admin/Reviews';
import AdminPayments from './pages/admin/Payments';
import AdminUsers from './pages/admin/Users';
import AdminReports from './pages/admin/Reports';
import AdminMessages from './pages/admin/Messages';
import AdminSettings from './pages/admin/Settings';
import CookieConsent from './components/CookieConsent';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
};

const AdminRoute = ({ children }) => {
  const { user } = useAuth();
  return user?.role === 'admin' ? children : <Navigate to="/" />;
};

const PublicLayout = ({ children }) => <><Navbar />{children}<Footer /></>;

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <CookieConsent />
        <Routes>
          {/* Public */}
          <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
          <Route path="/boats" element={<PublicLayout><Boats /></PublicLayout>} />
          <Route path="/boats/:id" element={<PublicLayout><BoatDetail /></PublicLayout>} />
          <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
          <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />
          <Route path="/terms" element={<PublicLayout><Terms /></PublicLayout>} />
          <Route path="/faq" element={<PublicLayout><FAQ /></PublicLayout>} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Customer Protected */}
          <Route path="/my-reservations" element={<ProtectedRoute><PublicLayout><MyReservations /></PublicLayout></ProtectedRoute>} />
          <Route path="/my-reservations/:id" element={<ProtectedRoute><PublicLayout><MyReservationDetail /></PublicLayout></ProtectedRoute>} />
          <Route path="/payment/:id" element={<ProtectedRoute><PublicLayout><PaymentPage /></PublicLayout></ProtectedRoute>} />
          <Route path="/my-payments" element={<ProtectedRoute><PublicLayout><MyPayments /></PublicLayout></ProtectedRoute>} />
          <Route path="/my-reviews" element={<ProtectedRoute><PublicLayout><MyReviews /></PublicLayout></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><PublicLayout><Profile /></PublicLayout></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><PublicLayout><Notifications /></PublicLayout></ProtectedRoute>} />

          {/* Public Search */}
          <Route path="/search" element={<PublicLayout><SearchResults /></PublicLayout>} />

          {/* Admin */}
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/boats" element={<AdminRoute><AdminBoats /></AdminRoute>} />
          <Route path="/admin/boats/add" element={<AdminRoute><AdminBoatForm /></AdminRoute>} />
          <Route path="/admin/boats/edit/:id" element={<AdminRoute><AdminBoatForm /></AdminRoute>} />
          <Route path="/admin/bookings" element={<AdminRoute><AdminBookings /></AdminRoute>} />
          <Route path="/admin/bookings/:id" element={<AdminRoute><AdminBookingDetail /></AdminRoute>} />
          <Route path="/admin/reviews" element={<AdminRoute><AdminReviews /></AdminRoute>} />
          <Route path="/admin/payments" element={<AdminRoute><AdminPayments /></AdminRoute>} />
          <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
          <Route path="/admin/reports" element={<AdminRoute><AdminReports /></AdminRoute>} />
          <Route path="/admin/messages" element={<AdminRoute><AdminMessages /></AdminRoute>} />
          <Route path="/admin/settings" element={<AdminRoute><AdminSettings /></AdminRoute>} />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
