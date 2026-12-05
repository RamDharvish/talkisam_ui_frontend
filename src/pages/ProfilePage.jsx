import { useEffect, useState } from 'react'
import { Avatar } from '../components/Avatar'
import { ChangePasswordForm } from '../components/ChangePasswordForm'
import { UserForm } from '../components/UserForm'
import { useAuth } from '../context/AuthContext'

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString()
}

export function ProfilePage() {
  const { user, refreshProfile, updateProfile, changePassword } = useAuth()
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [saveMessage, setSaveMessage] = useState('')

  useEffect(() => {
    let active = true

    async function loadProfile() {
      setLoading(true)
      setLoadError('')
      try {
        await refreshProfile()
      } catch (err) {
        if (active) {
          setLoadError(err.message || 'Could not load your profile.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadProfile()
    return () => {
      active = false
    }
  }, [refreshProfile])

  if (loading && !user) {
    return (
      <section className="panel">
        <div className="empty-state" role="status" aria-live="polite">
          <p className="muted">Loading your profile...</p>
        </div>
      </section>
    )
  }

  return (
    <div className="profile-grid">
      <section className="panel profile-summary">
        <div className="profile-hero">
          <Avatar name={user?.name} src={user?.image} size="lg" />
          <div>
            <h2>{user?.name}</h2>
            <p className="muted">{user?.email}</p>
            <span className={`role-badge role-${user?.role}`}>{user?.role}</span>
          </div>
        </div>

        <dl className="detail-list">
          <div>
            <dt>Address</dt>
            <dd>{user?.address || 'Not provided'}</dd>
          </div>
          <div>
            <dt>Member since</dt>
            <dd>{formatDate(user?.createdAt)}</dd>
          </div>
          <div>
            <dt>Last updated</dt>
            <dd>{formatDate(user?.updatedAt)}</dd>
          </div>
        </dl>
      </section>

      <div className="profile-stack">
        <section className="panel profile-editor">
          <div className="panel-head">
            <div>
              <h2>Edit profile</h2>
              <p className="muted">Update your name, email, address, or photo</p>
            </div>
          </div>

          <div className="profile-form-wrap">
            {loadError ? (
              <div className="banner-error" role="alert">
                {loadError}
              </div>
            ) : null}

            {saveMessage ? (
              <div className="banner-success" role="status" aria-live="polite">
                {saveMessage}
              </div>
            ) : null}

            <UserForm
              key={`${user?._id || 'profile'}-${user?.updatedAt || ''}`}
              initialUser={user}
              showPasswordFields={false}
              submitLabel="Update profile"
              submittingLabel="Updating..."
              onSubmit={async (values) => {
                setSaveMessage('')
                await updateProfile(values)
                setSaveMessage('Profile updated!')
              }}
            />
          </div>
        </section>

        <section className="panel profile-password">
          <div className="panel-head">
            <div>
              <h2>Change password</h2>
              <p className="muted">Set a new password for your account</p>
            </div>
          </div>

          <div className="profile-form-wrap">
            <ChangePasswordForm onSubmit={changePassword} />
          </div>
        </section>
      </div>
    </div>
  )
}
