import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../utils/api'
import toast from 'react-hot-toast'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token')
      if (token) {
        const response = await authAPI.getCurrentUser()
        setUser(response.data)
        setIsAuthenticated(true)
      }
    } catch (error) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    } finally {
      setLoading(false)
    }
  }

  const signup = async (userData, guestCartId) => {
    try {
      const response = await authAPI.signup({ ...userData, guestCartId })
      const { token } = response.data
      if (token) {
        localStorage.setItem('token', token)
        await checkAuth()
        toast.success('Account created successfully!')
        return { success: true, cartMerged: response.data.cartMerged }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Signup failed')
      throw error
    }
  }

  const signin = async (credentials, guestCartId) => {
    try {
      const response = await authAPI.signin({ ...credentials, guestCartId })
      const { token } = response.data
      if (token) {
        localStorage.setItem('token', token)
        await checkAuth()
        toast.success('Login successful!')
        return { success: true, cartMerged: response.data.cartMerged }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed')
      throw error
    }
  }

  const signout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setIsAuthenticated(false)
    toast.success('Logged out successfully')
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        signup,
        signin,
        signout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
