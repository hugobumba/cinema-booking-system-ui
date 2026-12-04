import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'
import { AdminDashboardPage } from '../../features/admin/pages/AdminDashboardPage'
import { AdminManagementPage } from '../../features/admin/pages/AdminManagementPage'
import { AdminOperationsPage } from '../../features/admin/pages/AdminOperationsPage'
import { AdminStatsPage } from '../../features/admin/pages/AdminStatsPage'
import { ForbiddenPage } from '../../features/auth/pages/ForbiddenPage'
import { LoginPage } from '../../features/auth/pages/LoginPage'
import { RegisterPage } from '../../features/auth/pages/RegisterPage'
import { CustomerDashboardPage } from '../../features/customer/pages/CustomerDashboardPage'
import { MyReservationsPage } from '../../features/customer/pages/MyReservationsPage'
import { ProfilePage } from '../../features/customer/pages/ProfilePage'
import { HomePage } from '../../features/home/pages/HomePage'
import { MoviesCatalogPage } from '../../features/movies/pages/MoviesCatalogPage'
import { MovieDetailsPage } from '../../features/movies/pages/MovieDetailsPage'
import { ShowtimeReservationPage } from '../../features/reservations/pages/ShowtimeReservationPage'

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forbidden" element={<ForbiddenPage />} />

      <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
        <Route path="/customer" element={<CustomerDashboardPage />} />
        <Route path="/customer/reservations" element={<MyReservationsPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/manage" element={<AdminManagementPage />} />
        <Route path="/admin/operations" element={<AdminOperationsPage />} />
        <Route path="/admin/stats" element={<AdminStatsPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'CUSTOMER']} />}>
        <Route path="/movies" element={<MoviesCatalogPage />} />
        <Route path="/movies/:movieId" element={<MovieDetailsPage />} />
        <Route path="/showtimes/:showtimeId/reserve" element={<ShowtimeReservationPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
