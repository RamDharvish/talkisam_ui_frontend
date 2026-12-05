import { NavLink } from 'react-router-dom'

export function Sidebar({ open, onClose, onLogout, user }) {
  const isAdmin = user?.role === 'admin'

  return (
    <>
      {open ? <button className="sidebar-backdrop" type="button" aria-label="Close menu" onClick={onClose} /> : null}
      <aside className={`sidebar ${open ? 'is-open' : ''}`}>
        <div className="brand">
          <span className="brand-mark">T</span>
          <div>
            <p className="brand-name">Talkisam</p>
            <p className="brand-sub">{isAdmin ? 'Admin Console' : 'User Portal'}</p>
          </div>
        </div>

        <nav className="side-nav" aria-label="Main">
          {isAdmin ? (
            <NavLink to="/dashboard" className="nav-item" onClick={onClose}>
              Users Dashboard
            </NavLink>
          ) : null}
          <NavLink to="/profile" className="nav-item" onClick={onClose}>
            My Profile
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <p className="sidebar-admin">{user?.name}</p>
          <button type="button" className="btn btn-ghost btn-block" onClick={onLogout}>
            Log out
          </button>
        </div>
      </aside>
    </>
  )
}
