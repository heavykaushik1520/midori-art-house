import { useState, useEffect } from 'react'
import { Eye } from 'lucide-react'
import { adminOrderAPI } from '../../utils/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'

const AdminOrders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    loadOrders()
  }, [page, statusFilter])

  const loadOrders = async () => {
    try {
      setLoading(true)
      const params = { page, limit: 20 }
      const response = await adminOrderAPI.getOrders(params)
      
      
      const data = response.data || {}

      let ordersList = data.data || []
      if (statusFilter) {
        ordersList = ordersList.filter((o) => o.status === statusFilter)
      }

      setOrders(ordersList)
      setTotalPages(data.totalPages || data.pagination?.totalPages || 1)
    } catch (error) {
      console.error('Failed to load admin orders:', error)
    } finally {
      setLoading(false)
    }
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

  if (loading && orders.length === 0) {
    return <LoadingSpinner />
  }

  return (
    <div className="max-w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 uppercase">Orders</h1>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value)
            setPage(1)
          }}
          className="input-field w-full sm:w-auto text-sm sm:text-base min-w-[150px]"
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-8 sm:p-12 text-center">
          <p className="text-gray-500 text-base sm:text-lg">No orders found</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 md:px-6 py-3 md:py-4 text-left text-sm font-semibold text-gray-900">Order ID</th>
                  <th className="px-4 md:px-6 py-3 md:py-4 text-left text-sm font-semibold text-gray-900">Customer</th>
                  <th className="px-4 md:px-6 py-3 md:py-4 text-left text-sm font-semibold text-gray-900">Items</th>
                  <th className="px-4 md:px-6 py-3 md:py-4 text-left text-sm font-semibold text-gray-900">Amount</th>
                  <th className="px-4 md:px-6 py-3 md:py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-4 md:px-6 py-3 md:py-4 text-left text-sm font-semibold text-gray-900">Date</th>
                  <th className="px-4 md:px-6 py-3 md:py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 md:px-6 py-3 md:py-4 text-sm font-semibold">#{order.id}</td>
                    <td className="px-4 md:px-6 py-3 md:py-4 text-sm">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {order.firstName} {order.lastName}
                        </p>
                        <p className="text-gray-500 text-xs break-all">{order.emailAddress}</p>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 text-sm text-gray-700">
                      {order.orderItems?.length || order.orderItems?.length === 0
                        ? order.orderItems.length
                        : (order.orderItems || []).length}{' '}
                      item(s)
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 text-sm font-semibold text-gray-900">
                      ₹{parseFloat(order.totalAmount || 0).toLocaleString()}
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                        {order.status
                          ? order.status.charAt(0).toUpperCase() + order.status.slice(1)
                          : 'Unknown'}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 text-sm text-gray-600">
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4">
                      <button
                        className="text-primary-600 hover:text-primary-700 transition-colors"
                        type="button"
                        onClick={() => {
                          // Detail view can be implemented using adminOrderAPI.getOrderById
                          // Keeping minimal for now
                          console.log('View order', order.id)
                        }}
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row justify-center items-center gap-3 p-4 md:p-6 border-t bg-gray-50">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-5 py-2 border rounded-lg disabled:opacity-50 hover:bg-white transition-colors text-sm sm:text-base w-full sm:w-auto"
              >
                Previous
              </button>
              <span className="px-5 py-2 text-sm sm:text-base text-gray-700">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-5 py-2 border rounded-lg disabled:opacity-50 hover:bg-white transition-colors text-sm sm:text-base w-full sm:w-auto"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default AdminOrders
