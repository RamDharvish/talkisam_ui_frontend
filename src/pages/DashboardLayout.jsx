import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Header } from '../components/Header'
import { Sidebar } from '../components/Sidebar'
import { useAuth } from '../context/AuthContext'

export function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const isProfileRoute = location.pathname.startsWith('/profile')
  const title = isProfileRoute ? 'My Profile' : 'Admin Dashboard'
  const subtitle = isProfileRoute
    ? 'Manage your account details'
    : 'Manage users and accounts'

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <Sidebar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onLogout={handleLogout}
        user={user}
      />
      <div className="app-main">
        <Header
          title={title}
          subtitle={subtitle}
          user={user}
          onMenu={() => setMenuOpen(true)}
          onLogout={handleLogout}
        />
        <div className="page-body">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
