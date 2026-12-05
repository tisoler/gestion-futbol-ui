import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/auth-context'
import { Spinner } from './ui'

export default function ProtectedRoute() {
  const { firebaseUser, loading } = useAuth()
  if (loading) return <div className="auth-page"><Spinner label="Cargando sesión..." /></div>
  if (!firebaseUser) return <Navigate to="/login" replace />
  return <Outlet />
}
