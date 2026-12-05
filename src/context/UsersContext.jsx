import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { apiRequest, buildUserFormData } from '../utils/api'
import { useAuth } from './AuthContext'

const UsersContext = createContext(null)

export function UsersProvider({ children }) {
  const { isAuthenticated, isAdmin } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchUsers = useCallback(async () => {
    if (!isAuthenticated || !isAdmin) {
      return []
    }

    setLoading(true)
    setError('')
    try {
      const data = await apiRequest('/api/users')
      setUsers(data.users || [])
      return data.users || []
    } catch (err) {
      setError(err.message || 'Failed to load users.')
      return []
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated, isAdmin])

  const getUserDetails = useCallback(async (id) => {
    const data = await apiRequest(`/api/users/${id}`)
    return data.user
  }, [])

  const addUser = useCallback(async (values) => {
    const data = await apiRequest('/api/users', {
      method: 'POST',
      body: buildUserFormData(values),
    })
    setUsers((current) => [data.user, ...current])
    return data.user
  }, [])

  const updateUser = useCallback(async (id, values) => {
    const data = await apiRequest(`/api/users/${id}`, {
      method: 'PUT',
      body: buildUserFormData(values),
    })
    setUsers((current) => current.map((item) => (item._id === id ? data.user : item)))
    return data.user
  }, [])

  const deleteUser = useCallback(async (id) => {
    await apiRequest(`/api/users/${id}`, {
      method: 'DELETE',
    })
    setUsers((current) => current.filter((item) => item._id !== id))
  }, [])

  const visibleUsers = useMemo(
    () => (isAuthenticated && isAdmin ? users : []),
    [isAuthenticated, isAdmin, users]
  )

  const value = useMemo(
    () => ({
      users: visibleUsers,
      loading,
      error,
      fetchUsers,
      getUserDetails,
      addUser,
      updateUser,
      deleteUser,
    }),
    [visibleUsers, loading, error, fetchUsers, getUserDetails, addUser, updateUser, deleteUser]
  )

  return <UsersContext.Provider value={value}>{children}</UsersContext.Provider>
}

export function useUsers() {
  const context = useContext(UsersContext)
  if (!context) {
    throw new Error('useUsers must be used within UsersProvider')
  }
  return context
}
