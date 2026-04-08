import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { orderAPI } from '../../utils/api'
import { Navigate } from 'react-router-dom'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { Package, Eye } from 'lucide-react'

const Orders = () => {
  const { isAuthenticated } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    if (isAuthenticated) {
      loadOrders()
    }
  }, [isAuthenticated, page])

  const loadOrders = async () => {
    try {
      setLoading(true)
      const response = await orderAPI.getMyOrders({ page, limit: 10 })
      setOrders(response.data.orders || [])
      setTotalPages(response.data.pagination?.totalPages || 1)
    } catch (error) {
      console.error('Failed to load orders:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      paid: 'bg-blue-100 text-blue-800',
      processing: 'bg-purple-100 text-purple-800',
      shipped: 'bg-indigo-100 text-indigo-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <div className="section-padding bg-gray-50 min-h-screen">
      <div className="container-custom">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-900 mb-6 sm:mb-8 uppercase">My Orders</h1>

        {orders.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-8 sm:p-12 text-center">
            <Package size={48} sm:size={64} className="mx-auto text-gray-300 mb-4" />
            <h2 className="text-xl sm:text-2xl font-bold text-primary-900 mb-2 uppercase">No orders yet</h2>
            <p className="text-sm sm:text-base text-gray-600 mb-6">Start shopping to see your orders here!</p>
            <Link to="/" className="btn-primary inline-block">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-xl shadow-md p-4 sm:p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 mb-2">
                      <h3 className="text-lg sm:text-xl font-bold text-primary-900 uppercase">Order #{order.id}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs sm:text-sm font-semibold ${getStatusColor(order.status)}`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base text-gray-600">
                      Placed on {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-sm sm:text-base text-gray-600">
                      {order.orderItems?.length || 0} item(s) • ₹{parseFloat(order.totalAmount).toLocaleString()}
                    </p>
                  </div>
                  <Link
                    to={`/orders/${order.id}`}
                    className="btn-outline flex items-center justify-center gap-2 text-sm sm:text-base w-full sm:w-auto"
                  >
                    <Eye size={18} sm:size={20} />
                    View Details
                  </Link>
                </div>
              </div>
            ))}

            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                >
                  Previous
                </button>
                <span className="px-4 py-2">Page {page} of {totalPages}</span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Orders
