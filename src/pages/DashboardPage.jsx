import { useEffect, useState } from 'react'
import { Avatar } from '../components/Avatar'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Modal } from '../components/Modal'
import { StatCard } from '../components/StatCard'
import { UserForm } from '../components/UserForm'
import { UsersTable } from '../components/UsersTable'
import { useAuth } from '../context/AuthContext'
import { useUsers } from '../context/UsersContext'

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString()
}

export function DashboardPage() {
  const { user: currentUser } = useAuth()
  const { users, loading, error, fetchUsers, getUserDetails, addUser, updateUser, deleteUser } =
    useUsers()
  const [mode, setMode] = useState(null)
  const [selected, setSelected] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState('')

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  function closeModals() {
    setMode(null)
    setSelected(null)
    setDetailLoading(false)
    setDetailError('')
  }

  async function handleView(user) {
    setSelected(user)
    setMode('view')
    setDetailLoading(true)
    setDetailError('')
    try {
      const freshUser = await getUserDetails(user._id)
      setSelected(freshUser)
    } catch (err) {
      setDetailError(err.message || 'Could not load user details.')
    } finally {
      setDetailLoading(false)
    }
  }

  const regularUsers = users.filter((item) => item.role !== 'admin')

  return (
    <>
      <section className="stats-row">
        <StatCard
          label="Registered users"
          value={regularUsers.length}
          hint="Active user accounts"
        />
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Users</h2>
            <p className="muted">Manage user accounts</p>
          </div>
          <div className="panel-actions">
            {/* <button
              type="button"
              className="btn btn-ghost"
              onClick={fetchUsers}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button> */}
            <button type="button" className="btn btn-primary" onClick={() => setMode('add')}>
              Add user
            </button>
          </div>
        </div>

        {error ? (
          <div className="panel-banner">
            <div className="banner-error" role="alert">
              {error}
            </div>
          </div>
        ) : null}

        {loading && regularUsers.length === 0 ? (
          <div className="empty-state" role="status" aria-live="polite">
            <p className="muted">Loading users...</p>
          </div>
        ) : (
          <UsersTable
            users={regularUsers}
            currentUserId={currentUser?._id}
            onView={handleView}
            onEdit={(user) => {
              setSelected(user)
              setMode('edit')
            }}
            onDelete={(user) => {
              setSelected(user)
              setMode('delete')
            }}
          />
        )}
      </section>

      {mode === 'view' && selected ? (
        <Modal title="User details" onClose={closeModals}>
          {detailError ? (
            <div className="banner-error" role="alert">
              {detailError}
            </div>
          ) : null}
          {detailLoading ? (
            <p className="muted" role="status">
              Loading...
            </p>
          ) : (
            <div className="user-detail-card">
              <div className="user-detail-head">
                <Avatar name={selected.name} src={selected.image} size="lg" />
                <div>
                  <h3>{selected.name}</h3>
                  <p className="muted">{selected.email}</p>
                  <span className={`role-badge role-${selected.role}`}>{selected.role}</span>
                </div>
              </div>
              <dl className="detail-list">
                <div>
                  <dt>Address</dt>
                  <dd>{selected.address || 'Not provided'}</dd>
                </div>
                <div>
                  <dt>Created</dt>
                  <dd>{formatDate(selected.createdAt)}</dd>
                </div>
                <div>
                  <dt>Last updated</dt>
                  <dd>{formatDate(selected.updatedAt)}</dd>
                </div>
              </dl>
              <div className="form-actions form-actions-single">
                <button type="button" className="btn btn-primary" onClick={closeModals}>
                  Close
                </button>
              </div>
            </div>
          )}
        </Modal>
      ) : null}

      {mode === 'add' ? (
        <Modal title="Add user" onClose={closeModals}>
          <UserForm
            submitLabel="Create user"
            submittingLabel="Creating..."
            onCancel={closeModals}
            onSubmit={async (values) => {
              await addUser(values)
              closeModals()
            }}
          />
        </Modal>
      ) : null}

      {mode === 'edit' && selected ? (
        <Modal title="Edit user" onClose={closeModals}>
          <UserForm
            initialUser={selected}
            submitLabel="Save changes"
            submittingLabel="Saving..."
            onCancel={closeModals}
            onSubmit={async (values) => {
              await updateUser(selected._id, values)
              closeModals()
            }}
          />
        </Modal>
      ) : null}

      {mode === 'delete' && selected ? (
        <ConfirmDialog
          title="Delete user"
          message={`Are you sure you want to delete ${selected.name}?`}
          confirmLabel="Delete"
          onClose={closeModals}
          onConfirm={async () => {
            await deleteUser(selected._id)
            closeModals()
          }}
        />
      ) : null}
    </>
  )
}
