import { createContext, useContext, useState, useEffect } from 'react'
import { adminAuthAPI } from '../utils/api'
import toast from 'react-hot-toast'

const AdminAuthContext = createContext()

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext)
  if (!context) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider')
  }
  return context
}

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('adminToken')
    if (token) {
      // We trust backend to validate token; frontend just tracks presence
      setAdmin({ role: 'admin' })
      setIsAuthenticated(true)
    }
    setLoading(false)
  }, [])

  const login = async (credentials) => {
    try {
      const response = await adminAuthAPI.login(credentials)
      const { token } = response.data || {}

      if (!token) {
        throw new Error('No token returned from admin login')
      }

      localStorage.setItem('adminToken', token)
      setAdmin({ role: 'admin', email: credentials.email })
      setIsAuthenticated(true)
      toast.success('Admin login successful!')

      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || 'Admin login failed'
      toast.error(message)
      throw error
    }
  }

  const logout = () => {
    localStorage.removeItem('adminToken')
    setAdmin(null)
    setIsAuthenticated(false)
    toast.success('Admin logged out')
  }

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        loading,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  )
}

