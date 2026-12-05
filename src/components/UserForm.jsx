import { useEffect, useId, useRef, useState } from 'react'
import { PasswordField } from './PasswordField'
import { TextField } from './TextField'
import { Avatar } from './Avatar'
import { validateImageFile, validateUserForm } from '../utils/validation'

function buildInitialValues(initialUser) {
  return {
    name: initialUser?.name || '',
    email: initialUser?.email || '',
    address: initialUser?.address || '',
  }
}

export function UserForm({
  initialUser,
  submitLabel,
  submittingLabel = 'Saving...',
  showPasswordFields = true,
  onSubmit,
  onCancel,
}) {
  const formId = useId()
  const fileInputRef = useRef(null)
  const isEdit = Boolean(initialUser)

  const [values, setValues] = useState(() => buildInitialValues(initialUser))
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(initialUser?.image || '')
  const [removeImage, setRemoveImage] = useState(false)
  const [errors, setErrors] = useState({})
  const [imageError, setImageError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  function clearFieldError(field) {
    if (!errors[field]) return
    setErrors((current) => {
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  const update = (field) => (event) => {
    const nextValue = event.target.value
    setValues((current) => ({ ...current, [field]: nextValue }))
    clearFieldError(field)
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0]
    setImageError('')
    if (!file) return

    const validationError = validateImageFile(file)
    if (validationError) {
      setImageError(validationError)
      event.target.value = ''
      return
    }

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl)
    }

    setImageFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setRemoveImage(false)
  }

  function handleRemoveImage() {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl)
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    setImageFile(null)
    setPreviewUrl('')
    setRemoveImage(Boolean(initialUser?.image))
    setImageError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateUserForm(
      { ...values, newPassword, confirmPassword },
      { requirePassword: !isEdit && showPasswordFields, includePassword: showPasswordFields }
    )
    setErrors(nextErrors)
    setSubmitError('')
    if (Object.keys(nextErrors).length > 0) return

    const payload = {
      name: values.name,
      email: values.email,
      address: values.address,
      imageFile,
      removeImage,
    }

    if (showPasswordFields && newPassword) {
      payload.password = newPassword
    }

    setSubmitting(true)
    try {
      await onSubmit(payload)
      if (isEdit) {
        setNewPassword('')
        setConfirmPassword('')
        setImageFile(null)
        setRemoveImage(false)
      }
    } catch (error) {
      setSubmitError(error.message || 'Failed to save. Please try again.')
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

      <div className="avatar-upload">
        <Avatar name={values.name || 'New user'} src={previewUrl} size="lg" />
        <div className="avatar-upload-controls">
          <div className="avatar-upload-actions">
            <label className="btn btn-ghost file-btn" htmlFor={`${formId}-image`}>
              Upload photo
              <input
                id={`${formId}-image`}
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageChange}
                className="visually-hidden"
              />
            </label>
            {previewUrl ? (
              <button type="button" className="btn btn-link" onClick={handleRemoveImage}>
                Remove
              </button>
            ) : null}
          </div>
          <p className="field-hint">JPEG, PNG, WEBP, or GIF up to 2MB.</p>
          {imageError ? (
            <p className="field-error" role="alert">
              {imageError}
            </p>
          ) : null}
        </div>
      </div>

      <TextField
        id={`${formId}-name`}
        name="name"
        label="Name"
        value={values.name}
        onChange={update('name')}
        error={errors.name}
        placeholder="Full name"
        autoComplete="name"
        required
      />
      <TextField
        id={`${formId}-email`}
        name="email"
        label="Email"
        type="email"
        value={values.email}
        onChange={update('email')}
        error={errors.email}
        placeholder="name@gmail.com"
        autoComplete="email"
        required
      />

            <TextField
        id={`${formId}-address`}
        name="address"
        label="Address"
        value={values.address}
        onChange={update('address')}
        placeholder="Street, city"
        autoComplete="street-address"
        optional
      />

      {showPasswordFields ? (
        <>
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
            placeholder={ 'At least 6 characters'}
            autoComplete="new-password"
            hint={isEdit ? '' : undefined}
            required={!isEdit}
          />
          <PasswordField
            id={`${formId}-confirm-password`}
            name="confirmPassword"
            label="Confirm Password"
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value)
              clearFieldError('confirmPassword')
            }}
            error={errors.confirmPassword}
            placeholder="Re-enter password"
            autoComplete="new-password"
            required={!isEdit || Boolean(newPassword)}
          />
        </>
      ) : null}



      <div className={onCancel ? 'form-actions' : 'form-actions form-actions-single'}>
        {onCancel ? (
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
        ) : null}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? submittingLabel : submitLabel}
        </button>
      </div>
    </form>
  )
}
