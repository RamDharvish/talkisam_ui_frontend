import { Avatar } from './Avatar'

export function Header({ title, subtitle, onMenu, onLogout, user }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="icon-btn menu-btn" onClick={onMenu} aria-label="Open menu">
          ☰
        </button>
        <div>
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
        </div>
      </div>
      <div className="topbar-right">
        <div className="user-header-badge">
          <Avatar name={user?.name} src={user?.image} />
          <div className="admin-chip">
            <span className="admin-role">{user?.role}</span>
            <span className="admin-name">{user?.name}</span>
          </div>
        </div>
        <button type="button" className="btn btn-ghost" onClick={onLogout}>
          Log out
        </button>
      </div>
    </header>
  )
}
