import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { PasswordField } from '../components/PasswordField'
import { TextField } from '../components/TextField'
import { useAuth } from '../context/AuthContext'
import { validateSignup } from '../utils/validation'

export function SignupPage() {
  const { isAuthenticated, user, loading, signup } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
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
    const nextErrors = validateSignup({ name, email, password })
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const result = await signup({ name, email, password })
      if (!result.ok) {
        setFormError(result.message)
        return
      }

      navigate('/login', {
        replace: true,
        state: {
          notice: 'Account created! Please sign in.',
          email: email.trim(),
        },
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login-shell">
      <section className="login-panel">
        <p className="eyebrow">Talkisam Account</p>
        <h1>Create an account</h1>
        <p className="muted login-lead">
          Sign up to get started.
        </p>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          {formError ? (
            <div className="banner-error" role="alert">
              {formError}
            </div>
          ) : null}

          <TextField
            id="signup-name"
            label="Full name"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              if (errors.name) setErrors((c) => ({ ...c, name: '' }))
            }}
            error={errors.name}
            placeholder="Your full name"
            autoComplete="name"
            required
          />
          <TextField
            id="signup-email"
            label="Email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              if (errors.email) setErrors((c) => ({ ...c, email: '' }))
            }}
            error={errors.email}
            placeholder="you@example.com"
            autoComplete="username"
            required
          />
          <PasswordField
            id="signup-password"
            label="Password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              if (errors.password) setErrors((c) => ({ ...c, password: '' }))
            }}
            error={errors.password}
            placeholder="At least 6 characters"
            autoComplete="new-password"
            hint="Use at least 6 characters."
            required
          />

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">
            Sign in
          </Link>
        </p>
      </section>
    </div>
  )
}
