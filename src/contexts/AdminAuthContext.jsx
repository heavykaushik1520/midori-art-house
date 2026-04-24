import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { ADMIN_AUTH_CHANGED_EVENT, adminAuthAPI } from '../utils/api'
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
  const autoLogoutTimerRef = useRef(null)

  const decodeJwtPayload = (token) => {
    try {
      const parts = String(token || '').split('.')
      if (parts.length !== 3) return null
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
      const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
      const decoded = window.atob(padded)
      return JSON.parse(decoded)
    } catch (error) {
      return null
    }
  }

  const getExpiryMs = (token) => {
    const payload = decodeJwtPayload(token)
    if (!payload?.exp) return null
    return Number(payload.exp) * 1000
  }

  const clearAutoLogoutTimer = () => {
    if (autoLogoutTimerRef.current) {
      clearTimeout(autoLogoutTimerRef.current)
      autoLogoutTimerRef.current = null
    }
  }

  const scheduleAutoLogout = (token) => {
    clearAutoLogoutTimer()
    const expiryMs = getExpiryMs(token)
    if (!expiryMs) return

    const msLeft = expiryMs - Date.now()
    if (msLeft <= 0) {
      localStorage.removeItem('adminToken')
      setAdmin(null)
      setIsAuthenticated(false)
      window.dispatchEvent(
        new CustomEvent(ADMIN_AUTH_CHANGED_EVENT, {
          detail: { token: null, reason: 'expired' },
        })
      )
      return
    }

    const timeoutMs = Math.min(msLeft, 2_147_483_647)
    autoLogoutTimerRef.current = window.setTimeout(() => {
      localStorage.removeItem('adminToken')
      setAdmin(null)
      setIsAuthenticated(false)
      window.dispatchEvent(
        new CustomEvent(ADMIN_AUTH_CHANGED_EVENT, {
          detail: { token: null, reason: 'expired' },
        })
      )
    }, timeoutMs)
  }

  const applyTokenState = (token, options = {}) => {
    const reason = options.reason || 'sync'
    const shouldToastExpired = options.toastExpired || false
    const payload = decodeJwtPayload(token)
    const expiryMs = getExpiryMs(token)
    const isExpired = !token || !payload || !expiryMs || expiryMs <= Date.now()

    if (isExpired) {
      clearAutoLogoutTimer()
      setAdmin(null)
      setIsAuthenticated(false)
      if (token) {
        localStorage.removeItem('adminToken')
      }
      if (shouldToastExpired && reason === 'expired') {
        toast.error('Admin session expired. Please log in again.')
      }
      return false
    }

    setAdmin({
      role: payload.role || 'admin',
      adminId: payload.adminId || null,
    })
    setIsAuthenticated(true)
    scheduleAutoLogout(token)
    return true
  }

  useEffect(() => {
    const token = localStorage.getItem('adminToken')
    applyTokenState(token)

    const handleAdminAuthChanged = (event) => {
      const nextToken = event?.detail?.token ?? localStorage.getItem('adminToken')
      const reason = event?.detail?.reason || 'sync'
      applyTokenState(nextToken, { reason, toastExpired: reason === 'expired' })
    }

    const handleStorageChange = (event) => {
      if (event.key !== 'adminToken') return
      applyTokenState(event.newValue)
    }

    window.addEventListener(ADMIN_AUTH_CHANGED_EVENT, handleAdminAuthChanged)
    window.addEventListener('storage', handleStorageChange)
    setLoading(false)

    return () => {
      clearAutoLogoutTimer()
      window.removeEventListener(ADMIN_AUTH_CHANGED_EVENT, handleAdminAuthChanged)
      window.removeEventListener('storage', handleStorageChange)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const login = async (credentials) => {
    try {
      const response = await adminAuthAPI.login(credentials)
      const { token } = response.data || {}

      if (!token) {
        throw new Error('No token returned from admin login')
      }

      localStorage.setItem('adminToken', token)
      applyTokenState(token)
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
    clearAutoLogoutTimer()
    setAdmin(null)
    setIsAuthenticated(false)
    toast.success('Admin logged out')
    window.dispatchEvent(
      new CustomEvent(ADMIN_AUTH_CHANGED_EVENT, {
        detail: { token: null, reason: 'manual' },
      })
    )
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

