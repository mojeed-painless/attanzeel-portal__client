import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop.jsx';
import ProtectedRoute from './components/ProtectedRoute';

const Home = lazy(() => import('./pages/Home'));
const Dashboard = lazy(() => import('./pages/StudentDashboard.jsx'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const StaffDashboard = lazy(() => import('./pages/StaffDashboard'));
const NotFound = lazy(() => import('./pages/NotFound'));

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Suspense fallback={<div style={{ display: 'grid', placeItems: 'center', minHeight: '100vh' }}>Loading...</div>}>
        <Routes>
          {/* Login Page - Public */}
          <Route path="/" element={<Home />} />

          {/* Student Dashboard - Protected */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute 
                element={<Dashboard />} 
                allowedRoles={['student']}
              />
            } 
          />

          {/* Admin Dashboard - Protected */}
          <Route 
            path="/admin-dashboard" 
            element={
              <ProtectedRoute 
                element={<AdminDashboard />} 
                allowedRoles={['admin']}
              />
            } 
          />

          {/* Staff Dashboard - Protected */}
          <Route 
            path="/staff-dashboard" 
            element={
              <ProtectedRoute 
                element={<StaffDashboard />} 
                allowedRoles={['staff']}
              />
            } 
          />

          {/* 404 Page */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Router>
  )
}

export default App
