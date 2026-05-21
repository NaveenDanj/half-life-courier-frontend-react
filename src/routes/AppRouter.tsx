import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { PublicOnly, RequireAuth, RequireAdmin } from '../components/layout/AuthGate'
import { HomePage } from '../pages/HomePage'
import { LoginPage } from '../pages/LoginPage'
import { RegisterPage } from '../pages/RegisterPage'
import { DashboardPage } from '../pages/DashboardPage'
import { TrackShipmentPage } from '../pages/TrackShipmentPage'
import { AdminUsersPage } from '../pages/AdminUsersPage'

export function AppRouter() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <AppLayout>
            <HomePage />
          </AppLayout>
        }
      />
      <Route
        path="/login"
        element={
          <AppLayout>
            <PublicOnly>
              <LoginPage />
            </PublicOnly>
          </AppLayout>
        }
      />
      <Route
        path="/register"
        element={
          <AppLayout>
            <PublicOnly>
              <RegisterPage />
            </PublicOnly>
          </AppLayout>
        }
      />
      <Route
        path="/track"
        element={
          <AppLayout>
            <TrackShipmentPage />
          </AppLayout>
        }
      />
      <Route
        path="/dashboard"
        element={
          <AppLayout>
            <RequireAuth>
              <DashboardPage />
            </RequireAuth>
          </AppLayout>
        }
      />
      <Route
        path="/admin/users"
        element={
          <AppLayout>
            <RequireAuth>
              <RequireAdmin>
                <AdminUsersPage />
              </RequireAdmin>
            </RequireAuth>
          </AppLayout>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
