import { useState, useEffect } from 'react'
import { Package, DollarSign, TrendingUp, Users } from 'lucide-react'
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
    return <div className="text-center py-12">Loading dashboard...</div>
  }

  const statCards = [
    {
      title: 'Total Orders',
      value: stats.totalOrders || 0,
      icon: Package,
      color: 'bg-blue-500',
    },
    {
      title: 'Total Revenue',
      value: `₹${(stats.totalRevenue || 0).toLocaleString()}`,
      icon: DollarSign,
      color: 'bg-green-500',
    },
    {
      title: 'Total Users',
      value: stats.totalUsers || 0,
      icon: Users,
      color: 'bg-purple-500',
    },
    {
      title: 'Total Products',
      value: stats.totalProducts || 0,
      icon: TrendingUp,
      color: 'bg-yellow-500',
    },
  ]

  return (
    <div className="max-w-full">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 md:mb-8 uppercase">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5 md:gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.title} className="bg-white rounded-xl shadow-md p-5 sm:p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-gray-600 text-xs sm:text-sm mb-2">{stat.title}</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg flex-shrink-0`}>
                  <Icon className="text-white" size={24} />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default AdminDashboard
