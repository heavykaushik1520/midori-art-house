import { useState, useEffect } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { orderAPI, IMAGE_BASE_URL } from '../../utils/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { Package, MapPin, Phone, Mail } from 'lucide-react'

const OrderDetail = () => {
  const { id } = useParams()
  const { isAuthenticated } = useAuth()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isAuthenticated) {
      loadOrder()
    }
  }, [id, isAuthenticated])

  const loadOrder = async () => {
    try {
      setLoading(true)
      const response = await orderAPI.getOrderById(id)
      setOrder(response.data.order || response.data)
    } catch (error) {
      console.error('Failed to load order:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (loading) {
    return <LoadingSpinner />
  }

  if (!order) {
    return (
      <div className="section-padding text-center">
        <p className="text-gray-500">Order not found</p>
      </div>
    )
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

  return (
    <div className="section-padding bg-gray-50 min-h-screen">
      <div className="container-custom max-w-4xl">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-900 mb-6 sm:mb-8 uppercase">Order Details</h1>

        {/* Order Info */}
        <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4 sm:mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-primary-900 uppercase">Order #{order.id}</h2>
              <p className="text-gray-600 mt-1">
                Placed on {new Date(order.createdAt).toLocaleDateString()}
              </p>
            </div>
            <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`}>
              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </span>
          </div>

          {/* Shipping Address */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 uppercase">
              <MapPin size={20} />
              Shipping Address
            </h3>
            <div className="text-gray-600 space-y-1">
              <p className="font-semibold text-gray-900">
                {order.firstName} {order.lastName}
              </p>
              <p>{order.fullAddress}</p>
              <p>
                {order.townOrCity}, {order.state} {order.pinCode}
              </p>
              <p>{order.country}</p>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mt-3">
                <div className="flex items-center gap-2 text-gray-600 text-sm sm:text-base">
                  <Phone size={16} />
                  <span>{order.mobileNumber}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 text-sm sm:text-base">
                  <Mail size={16} />
                  <span className="break-all">{order.emailAddress}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 mb-4 sm:mb-6">
          <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 flex items-center gap-2 uppercase">
            <Package size={20} />
            Order Items
          </h3>
          <div className="space-y-4">
            {order.orderItems?.map((item) => {
              const imageUrl = item.itemImage
                ? item.itemImage.startsWith('http')
                  ? item.itemImage
                  : `${IMAGE_BASE_URL}${item.itemImage}`
                : '/placeholder.jpg'

              return (
                <div key={item.id} className="flex flex-col sm:flex-row gap-3 sm:gap-4 border-b pb-4 last:border-0">
                  <img
                    src={imageUrl}
                    alt={item.itemTitle}
                    className="w-full sm:w-20 h-20 object-cover rounded-lg self-center sm:self-start"
                    onError={(e) => {
                      e.target.src = '/placeholder.jpg'
                    }}
                  />
                  <div className="flex-1">
                    <h4 className="font-semibold text-primary-900 text-sm sm:text-base uppercase">{item.itemTitle}</h4>
                    <p className="text-gray-600 text-xs sm:text-sm mt-1">Quantity: {item.quantity}</p>
                    <p className="text-primary-600 font-semibold mt-2 text-sm sm:text-base">
                      ₹{parseFloat(item.priceAtPurchase).toLocaleString()} each
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-base sm:text-lg font-bold text-gray-900">
                      ₹{(parseFloat(item.priceAtPurchase) * item.quantity).toLocaleString()}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
          <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 uppercase">Order Summary</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-semibold">
                ₹{parseFloat(order.totalAmount).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Shipping</span>
              <span className="font-semibold">Free</span>
            </div>
            <div className="border-t pt-2 mt-2">
              <div className="flex justify-between text-xl font-bold">
                <span>Total</span>
                <span className="text-primary-600">
                  ₹{parseFloat(order.totalAmount).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderDetail
