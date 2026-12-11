import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'

export function RequireAuth() {
  const { user, loading, configured } = useAuth()
  const location = useLocation()

  if (loading) return <div className="auth-loading-page" role="status">Checking your account…</div>
  if (!configured || !user) return <Navigate to="/account" state={{ from: location }} replace />
  return <Outlet />
}
