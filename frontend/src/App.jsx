import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import RoleBasedRoute from './components/RoleBasedRoute';

import DonorLayout from './layouts/DonorLayout';
import ReceiverLayout from './layouts/ReceiverLayout';

import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';

import DonorDashboard from './pages/DonorDashboard';
import AddDonation from './pages/AddDonation';
import MyDonations from './pages/MyDonations';
import ManageRequests from './pages/ManageRequests';
import DonorTrackingPage from './pages/DonorTrackingPage';

import ReceiverDashboard from './pages/ReceiverDashboard';
import AvailableFood from './pages/AvailableFood';
import MyRequests from './pages/MyRequests';
import TrackRequests from './pages/TrackRequests';

function AnimatedRoutes() {
  const location = useLocation();
  // Group nested dashboard paths so layout shells stay mounted while inner pages animate cleanly
  const topKey = location.pathname.startsWith('/donor')
    ? 'donor-shell'
    : location.pathname.startsWith('/receiver')
      ? 'receiver-shell'
      : location.pathname;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={topKey}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
      >
        <Routes location={location}>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />

          {/* Donor Protected Routes */}
          <Route
            path="/donor"
            element={
              <ProtectedRoute>
                <RoleBasedRoute allowedRole="donor">
                  <DonorLayout />
                </RoleBasedRoute>
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DonorDashboard />} />
            <Route path="add-food" element={<AddDonation />} />
            <Route path="my-donations" element={<MyDonations />} />
            <Route path="requests" element={<ManageRequests />} />
            <Route path="tracking" element={<DonorTrackingPage />} />
          </Route>

          {/* Receiver Protected Routes */}
          <Route
            path="/receiver"
            element={
              <ProtectedRoute>
                <RoleBasedRoute allowedRole="receiver">
                  <ReceiverLayout />
                </RoleBasedRoute>
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<ReceiverDashboard />} />
            <Route path="available-food" element={<AvailableFood />} />
            <Route path="my-requests" element={<MyRequests />} />
            <Route path="track-requests" element={<TrackRequests />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
          <AnimatedRoutes />
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>
  );
}
