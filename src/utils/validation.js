const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(String(value).trim())
}

export function validateLogin({ email, password }) {
  const errors = {}

  if (!String(email || '').trim()) {
    errors.email = 'Email is required.'
  } else if (!isValidEmail(email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!password) {
    errors.password = 'Password is required.'
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.'
  }

  return errors
}

export function validateSignup({ name, email, password }) {
  return validateUserForm({ name, email, password }, { requirePassword: true })
}

export function validateUserForm(
  values,
  { requirePassword = false, includePassword = true } = {}
) {
  const errors = {}
  const trimmedName = String(values.name || '').trim()

  if (!trimmedName) {
    errors.name = 'Name is required.'
  } else if (trimmedName.length < 2) {
    errors.name = 'Name must be at least 2 characters.'
  }

  if (!String(values.email || '').trim()) {
    errors.email = 'Email is required.'
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (includePassword) {
    const newPassword = values.newPassword ?? values.password ?? ''
    const confirmPassword = values.confirmPassword

    if (requirePassword || newPassword || confirmPassword) {
      if (!newPassword) {
        errors.newPassword = 'Password is required.'
        errors.password = 'Password is required.'
      } else if (newPassword.length < 6) {
        errors.newPassword = 'Password must be at least 6 characters.'
        errors.password = 'Password must be at least 6 characters.'
      }

      if (confirmPassword !== undefined) {
        if (!confirmPassword) {
          errors.confirmPassword = 'Please confirm your password.'
        } else if (confirmPassword !== newPassword) {
          errors.confirmPassword = 'Passwords do not match.'
        }
      }
    }
  }

  return errors
}

export function validateChangePassword({ newPassword, confirmPassword }) {
  const errors = {}

  if (!newPassword) {
    errors.newPassword = 'New password is required.'
  } else if (newPassword.length < 6) {
    errors.newPassword = 'New password must be at least 6 characters.'
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your new password.'
  } else if (confirmPassword !== newPassword) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return errors
}

export function validateImageFile(file) {
  if (!file) return ''
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return 'Only JPEG, PNG, WEBP, and GIF images are allowed.'
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Image must be 2MB or smaller.'
  }
  return ''
}

export function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}
