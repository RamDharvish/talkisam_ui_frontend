import { useId, useState } from 'react'
import { PasswordField } from './PasswordField'
import { validateChangePassword } from '../utils/validation'

export function ChangePasswordForm({ onSubmit }) {
  const formId = useId()
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function clearFieldError(field) {
    if (!errors[field]) return
    setErrors((current) => {
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateChangePassword({
      newPassword,
      confirmPassword,
    })
    setErrors(nextErrors)
    setSubmitError('')
    setSuccessMessage('')
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      await onSubmit({
        newPassword,
        confirmPassword,
      })
      setNewPassword('')
      setConfirmPassword('')
      setSuccessMessage('Password changed!')
    } catch (error) {
      setSubmitError(error.message || 'Failed to change password. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="user-form" onSubmit={handleSubmit} noValidate>
      {submitError ? (
        <div className="banner-error" role="alert">
          {submitError}
        </div>
      ) : null}

      {successMessage ? (
        <div className="banner-success" role="status" aria-live="polite">
          {successMessage}
        </div>
      ) : null}

      <PasswordField
        id={`${formId}-new-password`}
        name="newPassword"
        label="New Password"
        value={newPassword}
        onChange={(event) => {
          setNewPassword(event.target.value)
          clearFieldError('newPassword')
        }}
        error={errors.newPassword}
        placeholder="At least 6 characters"
        autoComplete="new-password"
        hint="Must be at least 6 characters."
        required
      />

      <PasswordField
        id={`${formId}-confirm-password`}
        name="confirmPassword"
        label="Confirm New Password"
        value={confirmPassword}
        onChange={(event) => {
          setConfirmPassword(event.target.value)
          clearFieldError('confirmPassword')
        }}
        error={errors.confirmPassword}
        placeholder="Re-enter your new password"
        autoComplete="new-password"
        required
      />

      <div className="form-actions form-actions-single">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Updating password...' : 'Change password'}
        </button>
      </div>
    </form>
  )
}
