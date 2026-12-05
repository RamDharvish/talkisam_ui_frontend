import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  apiRequest,
  buildUserFormData,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from '../utils/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(getStoredToken)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()))

  const logout = useCallback(() => {
    clearStoredToken()
    setToken(null)
    setUser(null)
    setLoading(false)
  }, [])

  useEffect(() => {
    let active = true

    async function loadSession() {
      const currentToken = getStoredToken()
      if (!currentToken) {
        if (active) {
          setUser(null)
          setLoading(false)
        }
        return
      }

      try {
        const data = await apiRequest('/api/auth/me', { token: currentToken })
        if (active) {
          setToken(currentToken)
          setUser(data.user)
        }
      } catch {
        if (active) {
          clearStoredToken()
          setToken(null)
          setUser(null)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadSession()
    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (email, password) => {
    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        token: null,
        body: {
          email: email.trim(),
          password,
        },
      })
      setStoredToken(data.token)
      setToken(data.token)
      setUser(data.user)
      return { ok: true, user: data.user }
    } catch (error) {
      return { ok: false, message: error.message || 'Login failed.' }
    }
  }, [])

  const signup = useCallback(async ({ name, email, password }) => {
    try {
      const data = await apiRequest('/api/auth/signup', {
        method: 'POST',
        token: null,
        body: {
          name: name.trim(),
          email: email.trim(),
          password,
        },
      })
      return { ok: true, user: data.user }
    } catch (error) {
      return { ok: false, message: error.message || 'Signup failed.' }
    }
  }, [])

  const refreshProfile = useCallback(async () => {
    const data = await apiRequest('/api/users/profile')
    setUser(data.user)
    return data.user
  }, [])

  const updateProfile = useCallback(async (values) => {
    const data = await apiRequest('/api/users/profile', {
      method: 'PUT',
      body: buildUserFormData(values),
    })
    setUser(data.user)
    return data.user
  }, [])

  const changePassword = useCallback(async ({ newPassword, confirmPassword }) => {
    return apiRequest('/api/users/change-password', {
      method: 'PUT',
      body: {
        newPassword,
        confirmPassword,
      },
    })
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      isAdmin: user?.role === 'admin',
      login,
      signup,
      logout,
      refreshProfile,
      updateProfile,
      changePassword,
    }),
    [user, token, loading, login, signup, logout, refreshProfile, updateProfile, changePassword]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
