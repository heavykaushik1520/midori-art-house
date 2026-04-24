import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Package, TrendingUp, Users, Layers, Plus, LayoutGrid, ArrowRight, Sparkles } from 'lucide-react'
import { adminAPI } from '../../utils/api'

const AdminDashboard = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      setLoading(true)
      const response = await adminAPI.getDashboardStats()
      setStats(response.data?.stats || null)
    } catch (error) {
      console.error('Failed to load admin dashboard stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading || !stats) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center rounded-2xl border border-stone-200/80 bg-white/60 text-stone-500 backdrop-blur-sm">
        Loading dashboard…
      </div>
    )
  }

  const statCards = [
    {
      title: 'Total orders',
      value: stats.totalOrders || 0,
      icon: Package,
      blob: 'from-sky-400/25 to-sky-600/10',
      iconBg: 'bg-sky-500',
    },
    {
      title: 'Categories',
      value: stats.totalCategories ?? 0,
      icon: LayoutGrid,
      blob: 'from-primary-400/25 to-primary-700/10',
      iconBg: 'bg-primary-600',
    },
    {
      title: 'Customers',
      value: stats.totalUsers || 0,
      icon: Users,
      blob: 'from-violet-400/25 to-violet-600/10',
      iconBg: 'bg-violet-500',
    },
    {
      title: 'Catalog items',
      value: stats.totalProducts || 0,
      icon: TrendingUp,
      blob: 'from-amber-400/25 to-amber-600/10',
      iconBg: 'bg-amber-500',
    },
  ]

  return (
    <div className="w-full space-y-8 md:space-y-10">
      <header className="flex flex-col gap-1 border-b border-stone-200/80 pb-6 md:flex-row md:items-end md:justify-between md:pb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-700/80">Overview</p>
          <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-2 max-w-xl text-sm text-stone-500 sm:text-base">
            Snapshot of your store, categories, and catalog — all in one place.
          </p>
        </div>
      </header>

      <section aria-label="Statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-5">
          {statCards.map((stat) => {
            const Icon = stat.icon
            return (
              <div
                key={stat.title}
                className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-5 shadow-sm shadow-stone-200/40 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary-200/60 hover:shadow-lg hover:shadow-stone-300/35 sm:p-6"
              >
                <div
                  className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br opacity-60 blur-2xl transition-opacity duration-300 group-hover:opacity-90 ${stat.blob}`}
                  aria-hidden
                />
                <div className="relative flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">
                      {stat.title}
                    </p>
                    <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight text-stone-900 sm:text-4xl">
                      {stat.value}
                    </p>
                  </div>
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${stat.iconBg} text-white shadow-md ring-2 ring-white/30 transition-transform duration-300 group-hover:scale-105 sm:h-14 sm:w-14`}
                  >
                    <Icon className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2} aria-hidden />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section
        className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-sm shadow-stone-200/50 sm:p-8"
        aria-label="Quick actions"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold uppercase tracking-wide text-stone-900 sm:text-xl">Quick actions</h2>
            <p className="mt-1 text-sm text-stone-500">Jump to the tools you use most.</p>
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            to="/admin/categories"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-primary-600/25 transition-all duration-200 hover:bg-primary-700 hover:shadow-lg hover:shadow-primary-600/30 active:scale-[0.98] sm:min-w-[14rem]"
          >
            <Layers size={20} strokeWidth={2} />
            Manage categories &amp; products
            <ArrowRight className="ml-1 h-4 w-4 opacity-90" strokeWidth={2.5} aria-hidden />
          </Link>
          <Link
            to="/admin/categories"
            className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-primary-600/90 bg-white px-5 py-3 text-sm font-semibold text-primary-800 transition-all duration-200 hover:border-primary-700 hover:bg-primary-50/80 active:scale-[0.98] sm:min-w-[12rem]"
          >
            <Plus size={20} strokeWidth={2} />
            Add category
          </Link>
        </div>
        <p className="mt-5 max-w-2xl border-t border-stone-100 pt-5 text-sm leading-relaxed text-stone-500">
          Open <strong className="font-semibold text-stone-700">Categories &amp; Products</strong> in the
          sidebar, then use <strong className="font-semibold text-stone-700">Add Category</strong> or{' '}
          <strong className="font-semibold text-stone-700">Manage Products</strong> on each row.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-dashed border-stone-200/90 bg-white/70 p-6 backdrop-blur-sm lg:col-span-2">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-stone-800">
            <Sparkles className="h-4 w-4 text-primary-600" strokeWidth={2} aria-hidden />
            Workflow tips
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-stone-600">
            <li className="flex gap-3">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" aria-hidden />
              Keep category thumbnails consistent for a cleaner public categories page.
            </li>
            <li className="flex gap-3">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" aria-hidden />
              Use the painting and craft lists for legacy catalog items; dynamic categories cover new work.
            </li>
            <li className="flex gap-3">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" aria-hidden />
              Check <strong className="font-medium text-stone-800">Orders</strong> when you enable checkout flows.
            </li>
          </ul>
        </div>
        <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-primary-700 via-primary-800 to-stone-900 p-6 text-white shadow-lg shadow-primary-900/20">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-200/90">Shortcuts</p>
            <p className="mt-3 font-serif text-xl font-semibold leading-snug">Curate the gallery</p>
            <p className="mt-2 text-sm text-primary-100/90">
              Products with strong thumbnails and short titles look best on the public site.
            </p>
          </div>
          <Link
            to="/admin/categories"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 backdrop-blur-sm transition-colors hover:bg-white/25"
          >
            Open categories
            <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
          </Link>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
