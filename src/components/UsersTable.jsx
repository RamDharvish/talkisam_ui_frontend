import { Avatar } from './Avatar'

export function UsersTable({ users, currentUserId, onView, onEdit, onDelete }) {
  if (users.length === 0) {
    return (
      <div className="empty-state">
        <h3>No users found</h3>
        <p>Click "Add user" to create one.</p>
      </div>
    )
  }

  return (
    <>
      <div className="table-wrap">
        <table className="users-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Address</th>
              <th className="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const canDelete = user._id !== currentUserId && user.role !== 'admin'
              return (
                <tr key={user._id}>
                  <td>
                    <div className="user-cell">
                      <Avatar name={user.name} src={user.image} />
                      <span className="user-name">{user.name}</span>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`role-badge role-${user.role}`}>{user.role}</span>
                  </td>
                  <td>{user.address || '—'}</td>
                  <td className="actions-col">
                    <div className="row-actions">
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onView(user)}>
                        View
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onEdit(user)}>
                        Edit
                      </button>
                      {canDelete ? (
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-sm"
                          onClick={() => onDelete(user)}
                        >
                          Delete
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <ul className="user-cards">
        {users.map((user) => {
          const canDelete = user._id !== currentUserId && user.role !== 'admin'
          return (
            <li key={user._id} className="user-card">
              <div className="user-card-top">
                <div className="user-cell">
                  <Avatar name={user.name} src={user.image} />
                  <div>
                    <p className="user-name">{user.name}</p>
                    <p className="muted">{user.email}</p>
                  </div>
                </div>
                <span className={`role-badge role-${user.role}`}>{user.role}</span>
              </div>
              <p className="card-address">{user.address || 'No address'}</p>
              <div className="row-actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => onView(user)}>
                  View
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => onEdit(user)}>
                  Edit
                </button>
                {canDelete ? (
                  <button
                    type="button"
                    className="btn btn-danger-ghost btn-sm"
                    onClick={() => onDelete(user)}
                  >
                    Delete
                  </button>
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
