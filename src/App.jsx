import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { AppProvider }  from './contexts/AppContext'
import ProtectedRoute   from './components/auth/ProtectedRoute'
import AdminRoute       from './components/auth/AdminRoute'
import Header           from './components/layout/Header'
import AdminLayout      from './components/layout/AdminLayout'

import LoginPage            from './pages/LoginPage'
import RegisterPage         from './pages/RegisterPage'
import ReservationPage      from './pages/ReservationPage'
import MyReservationsPage   from './pages/MyReservationsPage'
import DashboardPage        from './pages/admin/DashboardPage'
import AdminReservationsPage from './pages/admin/ReservationsPage'
import AdminSlotsPage       from './pages/admin/SlotsPage'
import AdminConditionsPage  from './pages/admin/ConditionsPage'

function UserLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            {/* 공개 라우트 */}
            <Route path="/login"    element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* 사용자 라우트 */}
            <Route path="/" element={
              <ProtectedRoute>
                <UserLayout><ReservationPage /></UserLayout>
              </ProtectedRoute>
            } />
            <Route path="/my-reservations" element={
              <ProtectedRoute>
                <UserLayout><MyReservationsPage /></UserLayout>
              </ProtectedRoute>
            } />

            {/* 관리자 라우트 (중첩) */}
            <Route path="/admin" element={
              <AdminRoute><AdminLayout /></AdminRoute>
            }>
              <Route index                element={<DashboardPage />} />
              <Route path="reservations"  element={<AdminReservationsPage />} />
              <Route path="slots"         element={<AdminSlotsPage />} />
              <Route path="conditions"    element={<AdminConditionsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  )
}
