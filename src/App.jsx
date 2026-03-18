import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { AppProvider }           from './context/AppContext'
import { ToastProvider }         from './hooks/useToast'

import Login      from './pages/Login'
import Dashboard  from './pages/Dashboard'
import Members    from './pages/Members'
import Attendance from './pages/Attendance'
import Projects   from './pages/Projects'
import Meetings   from './pages/Meetings'
import Analytics  from './pages/Analytics'

// Protected route — redirects to login if not authenticated
function Protected({ children, adminOnly = false }) {
  const { user, isAdmin } = useAuth()
  if (!user)               return <Navigate to="/login" replace />
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" replace />
  return children
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />

      <Route path="/dashboard"  element={<Protected><Dashboard /></Protected>}  />
      <Route path="/members"    element={<Protected><Members /></Protected>}    />
      <Route path="/attendance" element={<Protected><Attendance /></Protected>} />
      <Route path="/projects"   element={<Protected><Projects /></Protected>}   />
      <Route path="/meetings"   element={<Protected><Meetings /></Protected>}   />
      <Route path="/analytics"  element={<Protected adminOnly><Analytics /></Protected>} />

      {/* Default redirect */}
      <Route path="/"  element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      <Route path="*"  element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <AppProvider>
            <AppRoutes />
          </AppProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
