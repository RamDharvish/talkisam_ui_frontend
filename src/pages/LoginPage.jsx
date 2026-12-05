import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { PasswordField } from '../components/PasswordField'
import { TextField } from '../components/TextField'
import { useAuth } from '../context/AuthContext'
import { validateLogin } from '../utils/validation'

export function LoginPage() {
  const { isAuthenticated, user, loading, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const signupNotice = location.state?.notice || ''
  const [email, setEmail] = useState(() => location.state?.email || '')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (loading) {
    return (
      <div className="login-shell">
        <div className="login-panel loading-panel" role="status" aria-live="polite">
          <p className="muted">Loading...</p>
        </div>
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={user?.role === 'admin' ? '/dashboard' : '/profile'} replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateLogin({ email, password })
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const result = await login(email, password)
      if (!result.ok) {
        setFormError(result.message)
        return
      }

      const defaultPath = result.user?.role === 'admin' ? '/dashboard' : '/profile'
      const requestedPath = location.state?.from?.pathname
      const nextPath =
        requestedPath && !(result.user?.role !== 'admin' && requestedPath === '/dashboard')
          ? requestedPath
          : defaultPath
      navigate(nextPath, { replace: true })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login-shell">
      <section className="login-panel">
        <p className="eyebrow">Talkisam Account</p>
        <h1>Sign in</h1>
        <p className="muted login-lead">
          Sign in with your email and password.
        </p>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          {signupNotice && !formError ? (
            <div className="banner-success" role="status" aria-live="polite">
              {signupNotice}
            </div>
          ) : null}
          {formError ? (
            <div className="banner-error" role="alert">
              {formError}
            </div>
          ) : null}

          <TextField
            id="login-email"
            label="Email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              if (errors.email) setErrors((c) => ({ ...c, email: '' }))
            }}
            error={errors.email}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
          <PasswordField
            id="login-password"
            label="Password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              if (errors.password) setErrors((c) => ({ ...c, password: '' }))
            }}
            error={errors.password}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="auth-switch">
          New here?{' '}
          <Link to="/signup" className="auth-link">
            Create an account
          </Link>
        </p>
      </section>
    </div>
  )
}



