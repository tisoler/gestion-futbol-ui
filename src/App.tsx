import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { AppProvider } from './contexts/AppContext'
import { ToastProvider } from './components/Toast'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import AuthPage from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Jugadores from './pages/Jugadores'
import JugadorDetalle from './pages/JugadorDetalle'
import Comparar from './pages/Comparar'
import Asistencias from './pages/Asistencias'
import Evaluaciones from './pages/Evaluaciones'
import Lesiones from './pages/Lesiones'
import { SesionesList, SesionDetalle } from './pages/Sesiones'
import { PartidosList, PartidoDetalle } from './pages/Partidos'
import General from './pages/General'
import { Clubes, ClubNuevo } from './pages/Clubes'
import { Usuarios, Permisos } from './pages/Admin'

function workspaceRoutes() {
  return [
    { path: '', element: <Dashboard /> },
    { path: 'jugadores', element: <Jugadores /> },
    { path: 'jugadores/:id', element: <JugadorDetalle /> },
    { path: 'comparar', element: <Comparar /> },
    { path: 'asistencias', element: <Asistencias /> },
    { path: 'evaluaciones', element: <Evaluaciones /> },
    { path: 'lesiones', element: <Lesiones /> },
    { path: 'sesiones', element: <SesionesList /> },
    { path: 'sesiones/:id', element: <SesionDetalle /> },
    { path: 'partidos', element: <PartidosList /> },
    { path: 'partidos/:id', element: <PartidoDetalle /> },
    { path: 'general', element: <General /> },
    { path: 'clubes', element: <Clubes /> },
    { path: 'clubes/nuevo', element: <ClubNuevo /> },
    { path: 'usuarios', element: <Usuarios /> },
    { path: 'permisos', element: <Permisos /> },
  ]
}

function Workspace() {
  return (
    <AppProvider>
      <Layout />
    </AppProvider>
  )
}

export default function App() {
  return (
    <Router>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/registro" element={<AuthPage mode="register" />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/app" element={<Workspace />}>
                {workspaceRoutes().map((r) => <Route key={r.path || 'index'} path={r.path} element={r.element} />)}
                <Route path="*" element={<Navigate to="/app" replace />} />
              </Route>
            </Route>

            <Route path="/demo" element={<Workspace />}>
              {workspaceRoutes().map((r) => <Route key={r.path || 'index'} path={r.path} element={r.element} />)}
              <Route path="*" element={<Navigate to="/demo" replace />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </Router>
  )
}
