const configuredApiUrl = import.meta.env.VITE_API_URL?.trim()

export const API_BASE_URL = configuredApiUrl
  ? configuredApiUrl.replace(/\/$/, '')
  : import.meta.env.DEV
    ? 'http://localhost:5000'
    : ''

const TOKEN_STORAGE_KEY = 'Talkisam-token'

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export function setStoredToken(token) {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token)
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearStoredToken() {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}

export function resolveImageUrl(imagePath) {
  if (!imagePath) return ''
  if (/^(https?:|data:|blob:)/i.test(imagePath)) return imagePath
  return `${API_BASE_URL}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`
}

export async function apiRequest(endpoint, { method = 'GET', body, token } = {}) {
  if (!API_BASE_URL) {
    throw new Error('API URL is not configured. Set VITE_API_URL in your deployment environment.')
  }

  const authToken = token !== undefined ? token : getStoredToken()
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData

  const headers = {}
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`
  }
  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Could not connect to the server. Please try again.')
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`)
    error.status = response.status
    throw error
  }

  return data
}

export function buildUserFormData(values) {
  const formData = new FormData()
  formData.append('name', values.name.trim())
  formData.append('email', values.email.trim())
  formData.append('address', (values.address || '').trim())

  const nextPassword = values.newPassword || values.password
  if (nextPassword) {
    formData.append('password', nextPassword)
  }

  if (values.imageFile) {
    formData.append('image', values.imageFile)
  } else if (values.removeImage) {
    formData.append('removeImage', 'true')
  }

  return formData
}
