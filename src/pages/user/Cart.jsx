/* eslint-disable no-unused-vars */
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react'
import { useCart } from '../../contexts/CartContext'
import { useAuth } from '../../contexts/AuthContext'
import { IMAGE_BASE_URL } from '../../utils/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

const Cart = () => {
  const { cart, loading, updateCartItem, removeFromCart } = useCart()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const handleQuantityChange = async (productType, itemId, newQuantity) => {
    if (newQuantity < 1) return
    try {
      await updateCartItem(productType, itemId, newQuantity)
    } catch (error) {
      // Error handled in context
    }
  }

  const handleRemove = async (productType, itemId) => {
    if (window.confirm('Remove this item from cart?')) {
      try {
        await removeFromCart(productType, itemId)
      } catch (error) {
        // Error handled in context
      }
    }
  }

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.error('Please login to checkout')
      navigate('/login', { state: { from: '/checkout' } })
      return
    }
    navigate('/checkout')
  }

  if (loading) {
    return <LoadingSpinner />
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="section-padding bg-gray-50 min-h-screen">
        <div className="container-custom">
          <div className="bg-white rounded-xl shadow-md p-8 sm:p-12 text-center">
            <ShoppingBag size={48} sm:size={64} className="mx-auto text-gray-300 mb-4" />
            <h2 className="text-xl sm:text-2xl font-bold text-primary-900 mb-2 uppercase">Your cart is empty</h2>
            <p className="text-sm sm:text-base text-gray-600 mb-6">Add some items to get started!</p>
            <Link to="/" className="btn-primary inline-block">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const itemCount = cart.items.reduce((n, line) => n + line.quantity, 0)

  return (
    <div className="section-padding bg-gray-50 min-h-screen">
      <div className="container-custom">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-900 mb-6 sm:mb-8 uppercase">Shopping Cart</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item) => {
              const imageUrl = item.thumbnailImage
                ? item.thumbnailImage.startsWith('http')
                  ? item.thumbnailImage
                  : `${IMAGE_BASE_URL}${item.thumbnailImage}`
                : '/placeholder.jpg'

              return (
                <div key={`${item.productType}-${item.id}`} className="bg-white rounded-xl shadow-md p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                    <Link
                      to={`/${item.productType === 'keyHolder' ? 'keyholders' : item.productType}s/${item.id}`}
                      className="flex-shrink-0 self-center sm:self-start"
                    >
                      <img
                        src={imageUrl}
                        alt={item.title}
                        className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-lg"
                        onError={(e) => {
                          e.target.src = '/placeholder.jpg'
                        }}
                      />
                    </Link>
                    <div className="flex-1">
                      <Link
                        to={`/${item.productType === 'keyHolder' ? 'keyholders' : item.productType}s/${item.id}`}
                        className="text-base sm:text-lg font-semibold text-gray-900 hover:text-primary-600 transition-colors"
                      >
                        {item.title}
                      </Link>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mt-4">
                        <div className="flex items-center border rounded-lg">
                          <button
                            onClick={() => handleQuantityChange(item.productType, item.id, item.quantity - 1)}
                            className="p-2 hover:bg-gray-100 transition-colors"
                          >
                            <Minus size={16} />
                          </button>
                          <span className="px-4 py-1">{item.quantity}</span>
                          <button
                            onClick={() => handleQuantityChange(item.productType, item.id, item.quantity + 1)}
                            className="p-2 hover:bg-gray-100 transition-colors"
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                        <button
                          onClick={() => handleRemove(item.productType, item.id)}
                          className="text-red-600 hover:text-red-700 p-2 transition-colors"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 lg:sticky lg:top-24">
              <h2 className="text-xl sm:text-2xl font-bold text-primary-900 mb-4 sm:mb-6 uppercase">Order Summary</h2>
              <div className="space-y-3 mb-6 text-gray-600 text-sm sm:text-base">
                <p>
                  <span className="font-semibold text-gray-900">{itemCount}</span> piece
                  {itemCount !== 1 ? 's' : ''} in your list.
                </p>
                <p className="text-gray-500">
                  Prices are not shown — works are for viewing and enquiry only.
                </p>
              </div>
              <button onClick={handleCheckout} className="btn-primary w-full">
                Proceed to Checkout
              </button>
              <Link to="/" className="block text-center mt-4 text-gray-600 hover:text-primary-600 transition-colors">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart
