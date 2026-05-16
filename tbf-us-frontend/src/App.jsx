import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import ProtectedRoute from './routes/ProtectedRoute'

import Home         from './pages/Home'
import AuthPage     from './pages/AuthPage'
import TripsPage    from './pages/TripsPage'
import PostTripPage from './pages/PostTripPage'
import Dashboard    from './pages/Dashboard'
import ProfilePage  from './pages/ProfilePage'
import NotFound     from './pages/NotFound'
import AdminLoginPage   from './pages/AdminLoginPage'
import AdminDashboard   from './pages/AdminDashboard'

// Guard: admin-only pages
const AdminRoute = ({ children }) => {
  const token = localStorage.getItem('tbf_admin_token')
  if (!token) return <Navigate to="/admin/login" replace />
  return children
}

const App = () => (
  <AuthProvider>
    <NotificationProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"         element={<Home />} />
          <Route path="/login"    element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/trips"    element={<ProtectedRoute><TripsPage /></ProtectedRoute>} />
          <Route path="/post-trip" element={<ProtectedRoute><PostTripPage /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/profile"   element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/profile/:userId" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

          {/* Admin routes */}
          <Route path="/admin/login"     element={<AdminLoginPage />} />
          <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </NotificationProvider>
  </AuthProvider>
)

export default App
