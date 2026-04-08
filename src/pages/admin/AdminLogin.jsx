import { useState } from 'react'
import { useNavigate, useLocation, Link, Navigate } from 'react-router-dom'
import { useAdminAuth } from '../../contexts/AdminAuthContext'

const AdminLogin = () => {
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { login, isAuthenticated } = useAdminAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      const result = await login(formData)
      if (result?.success) {
        const redirectTo = location.state?.from || '/admin'
        navigate(redirectTo, { replace: true })
      }
    } catch (error) {
      // Error toast handled in context
    } finally {
      setLoading(false)
    }
  }

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />
  }

  return (
    <div className="section-padding bg-gray-50 min-h-screen flex items-center">
      <div className="container-custom max-w-md mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2 uppercase">Admin Login</h1>
          <p className="text-sm sm:text-base text-gray-600 mb-6 sm:mb-8">Sign in to the Midori Art House admin panel</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold mb-2">Admin Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Password</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Signing in...' : 'Sign In as Admin'}
            </button>
          </form>

          <p className="text-center mt-6 text-gray-600 text-sm">
            This area is restricted to administrators.{' '}
            <Link to="/login" className="text-primary-600 hover:text-primary-700 font-semibold">
              Go to customer login
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default AdminLogin

