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
  Wine,
  Layers,
  GripVertical,
} from 'lucide-react'

const AdminLayout = () => {
  const { admin, logout, isAuthenticated, loading } = useAdminAuth()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 text-stone-600">
        Checking admin access…
      </div>
    )
  }

  if (!isAuthenticated || admin?.role !== 'admin') {
    return <Navigate to="/admin/login" replace />
  }

  const navItems = [
    { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/categories', label: 'Categories & Products', icon: Layers },
    { path: '/admin/product-order', label: 'Reorder products', icon: GripVertical },
    { path: '/admin/paintings', label: 'Paintings', icon: Palette },
    { path: '/admin/jewellery', label: 'Jewellery', icon: Gem },
    { path: '/admin/crafts-and-paintings', label: 'Crafts & Paintings', icon: Hammer },
    { path: '/admin/keyholders', label: 'Key Holders', icon: Key },
    { path: '/admin/bottle-arts', label: 'Bottle Arts', icon: Wine },
    { path: '/admin/orders', label: 'Orders', icon: ShoppingBag },
    { path: '/admin/users', label: 'Customers', icon: UsersIcon },
    { path: '/admin/admins', label: 'Admins', icon: Shield },
  ]

  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-br from-stone-100/90 via-stone-50 to-primary-50/30">
      <div className="flex min-h-screen min-w-0">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden fixed top-4 left-4 z-50 flex h-11 w-11 items-center justify-center rounded-xl border border-stone-200/80 bg-white/95 text-stone-800 shadow-lg shadow-stone-300/40 backdrop-blur-sm transition-transform active:scale-95"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <aside
          className={`${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          } fixed inset-y-0 left-0 z-40 flex w-[min(17rem,88vw)] flex-col border-r border-stone-200/80 bg-white/95 shadow-xl shadow-stone-300/20 backdrop-blur-md transition-transform duration-300 ease-out lg:inset-y-auto lg:top-0 lg:translate-x-0 lg:w-64 lg:min-h-screen lg:h-auto lg:shadow-none`}
        >
          <div className="shrink-0 border-b border-stone-100 bg-gradient-to-br from-white to-stone-50/80 px-5 py-6 md:px-6">
            <h1 className="font-serif text-xl font-bold tracking-tight text-primary-800 md:text-2xl">
              Midori Art House
            </h1>
            <p className="mt-1 text-xs font-medium uppercase tracking-[0.2em] text-stone-400">
              Admin
            </p>
          </div>

          <nav className="px-3 py-4 md:px-4 md:py-5">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive =
                item.path === '/admin/categories'
                  ? location.pathname.startsWith('/admin/categories')
                  : item.path === '/admin/product-order'
                    ? location.pathname.startsWith('/admin/product-order')
                    : location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`mb-1 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 md:px-4 md:py-2.5 md:text-[0.9375rem] ${
                    isActive
                      ? 'bg-primary-600 text-white shadow-md shadow-primary-600/25 ring-1 ring-primary-500/30'
                      : 'text-stone-600 hover:bg-stone-100/90 hover:text-primary-900'
                  }`}
                >
                  <Icon size={20} className={isActive ? 'text-white' : 'text-stone-500'} strokeWidth={2} />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="mt-auto shrink-0 border-t border-stone-100 bg-white/80 p-4 md:p-5">
            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 md:text-[0.9375rem]"
            >
              <LogOut size={20} strokeWidth={2} />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {mobileMenuOpen && (
          <button
            type="button"
            className="fixed inset-0 z-30 bg-stone-900/40 backdrop-blur-[2px] lg:hidden"
            aria-label="Close menu"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        <main className="min-h-screen min-w-0 flex-1 overflow-x-hidden lg:ml-64 lg:min-h-0">
          <div className="mx-auto w-full min-w-0 max-w-[min(100%,88rem)] px-4 pb-10 pt-16 sm:px-6 sm:pt-6 md:px-8 md:pb-12 md:pt-8 lg:pt-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
