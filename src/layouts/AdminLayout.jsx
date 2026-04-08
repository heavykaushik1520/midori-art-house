import { Outlet, Link, useLocation, Navigate } from 'react-router-dom'
import { useAdminAuth } from '../contexts/AdminAuthContext'
import { useState } from 'react'
import {
  LayoutDashboard,
  Palette,
  Gem,
  Hammer,
  Key,
  ShoppingBag,
  LogOut,
  Users as UsersIcon,
  Shield,
  Menu,
  X,
  Wine
} from 'lucide-react'

const AdminLayout = () => {
  const { admin, logout, isAuthenticated, loading } = useAdminAuth()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Checking admin access...</div>
  }

  if (!isAuthenticated || admin?.role !== 'admin') {
    return <Navigate to="/admin/login" replace />
  }

  const navItems = [
    { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/paintings', label: 'Paintings', icon: Palette },
    { path: '/admin/jewellery', label: 'jewellery', icon: Gem },
    { path: '/admin/crafts', label: 'Crafts', icon: Hammer },
    { path: '/admin/keyholders', label: 'Key Holders', icon: Key },
    { path: '/admin/bottle-arts', label: 'Bottle Arts', icon: Wine },
    { path: '/admin/orders', label: 'Orders', icon: ShoppingBag },
    { path: '/admin/users', label: 'Customers', icon: UsersIcon },
    { path: '/admin/admins', label: 'Admins', icon: Shield },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Sidebar */}
        <aside className={`${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:static w-64 bg-white shadow-lg min-h-screen left-0 top-0 z-40 transition-transform duration-300`}>
          <div className="p-5 md:p-6 border-b">
            <h1 className="text-xl md:text-2xl font-bold text-primary-600 uppercase">Midori Art House</h1>
            <p className="text-xs md:text-sm text-gray-500 mt-1">Admin Panel</p>
          </div>
          <nav className="p-4 md:p-5 overflow-y-auto max-h-[calc(100vh-200px)]">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-2.5 md:py-3 rounded-lg mb-2 transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary-600 font-semibold'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon size={20} />
                  <span className="text-sm md:text-base">{item.label}</span>
                </Link>
              )
            })}
          </nav>
          <div className="absolute bottom-0 left-0 right-0 p-4 md:p-5 border-t">
            <button
              onClick={logout}
              className="flex items-center gap-3 px-4 py-2.5 md:py-3 rounded-lg text-red-600 hover:bg-red-50 w-full transition-colors text-sm md:text-base"
            >
              <LogOut size={20} />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Mobile Overlay */}
        {mobileMenuOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 w-full lg:ml-64">
          <div className="p-4 sm:p-6 md:p-6 lg:p-8 max-w-[1600px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
