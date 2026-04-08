/* eslint-disable no-unused-vars */
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useCart } from '../../contexts/CartContext'
import { checkoutAPI, orderAPI } from '../../utils/api'
import { IMAGE_BASE_URL } from '../../utils/api'
import { Navigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import LoadingSpinner from '../../components/common/LoadingSpinner'

const Checkout = () => {
  const { isAuthenticated } = useAuth()
  const { cart, getCartTotal } = useCart()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [summary, setSummary] = useState(null)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    mobileNumber: '',
    emailAddress: '',
    fullAddress: '',
    townOrCity: '',
    country: 'India',
    state: '',
    pinCode: '',
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } })
      return
    }
    loadSummary()
  }, [isAuthenticated])

  const loadSummary = async () => {
    try {
      const response = await checkoutAPI.getSummary()
      setSummary(response.data.summary)
    } catch (error) {
      toast.error('Failed to load checkout summary')
      navigate('/cart')
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors = {}
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required'
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required'
    if (!/^\d{10}$/.test(formData.mobileNumber)) newErrors.mobileNumber = 'Valid 10-digit mobile number required'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.emailAddress)) newErrors.emailAddress = 'Valid email required'
    if (!formData.fullAddress.trim()) newErrors.fullAddress = 'Address is required'
    if (!formData.townOrCity.trim()) newErrors.townOrCity = 'City is required'
    if (!formData.state.trim()) newErrors.state = 'State is required'
    if (!/^\d{6}$/.test(formData.pinCode)) newErrors.pinCode = 'Valid 6-digit pin code required'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) {
      toast.error('Please fix the errors in the form')
      return
    }

    try {
      setLoading(true)
      // Validate address first
      await checkoutAPI.validateAddress(formData)
      
      // Create order
      const response = await orderAPI.createOrder(formData)
      toast.success('Order created successfully!')
      navigate(`/orders/${response.data.order.id}`)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create order')
    } finally {
      setLoading(false)
    }
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: '/checkout' }} replace />
  }

  if (!summary) {
    return <LoadingSpinner />
  }

  const total = getCartTotal()
  const shipping = total > 1000 ? 0 : 50
  const finalTotal = total + shipping

  return (
    <div className="section-padding bg-gray-50 min-h-screen">
      <div className="container-custom">
        <h1 className="text-4xl font-bold text-primary-900 mb-8 uppercase">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Shipping Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6">
              <h2 className="text-xl sm:text-2xl font-bold text-primary-900 mb-4 sm:mb-6 uppercase">Shipping Information</h2>

              <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label className="block text-sm font-semibold mb-2">First Name *</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    className={`input-field ${errors.firstName ? 'border-red-500' : ''}`}
                  />
                  {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Last Name *</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    className={`input-field ${errors.lastName ? 'border-red-500' : ''}`}
                  />
                  {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label className="block text-sm font-semibold mb-2">Mobile Number *</label>
                  <input
                    type="tel"
                    name="mobileNumber"
                    value={formData.mobileNumber}
                    onChange={handleChange}
                    maxLength={10}
                    className={`input-field ${errors.mobileNumber ? 'border-red-500' : ''}`}
                  />
                  {errors.mobileNumber && <p className="text-red-500 text-sm mt-1">{errors.mobileNumber}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Email Address *</label>
                  <input
                    type="email"
                    name="emailAddress"
                    value={formData.emailAddress}
                    onChange={handleChange}
                    className={`input-field ${errors.emailAddress ? 'border-red-500' : ''}`}
                  />
                  {errors.emailAddress && <p className="text-red-500 text-sm mt-1">{errors.emailAddress}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Full Address *</label>
                <textarea
                  name="fullAddress"
                  value={formData.fullAddress}
                  onChange={handleChange}
                  rows={3}
                  className={`input-field ${errors.fullAddress ? 'border-red-500' : ''}`}
                />
                {errors.fullAddress && <p className="text-red-500 text-sm mt-1">{errors.fullAddress}</p>}
              </div>

              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                <div>
                  <label className="block text-sm font-semibold mb-2">Town/City *</label>
                  <input
                    type="text"
                    name="townOrCity"
                    value={formData.townOrCity}
                    onChange={handleChange}
                    className={`input-field ${errors.townOrCity ? 'border-red-500' : ''}`}
                  />
                  {errors.townOrCity && <p className="text-red-500 text-sm mt-1">{errors.townOrCity}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">State *</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className={`input-field ${errors.state ? 'border-red-500' : ''}`}
                  />
                  {errors.state && <p className="text-red-500 text-sm mt-1">{errors.state}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Pin Code *</label>
                  <input
                    type="text"
                    name="pinCode"
                    value={formData.pinCode}
                    onChange={handleChange}
                    maxLength={6}
                    className={`input-field ${errors.pinCode ? 'border-red-500' : ''}`}
                  />
                  {errors.pinCode && <p className="text-red-500 text-sm mt-1">{errors.pinCode}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Country *</label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className="input-field"
                />
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Processing...' : 'Place Order'}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 lg:sticky lg:top-24">
              <h2 className="text-xl sm:text-2xl font-bold text-primary-900 mb-4 sm:mb-6 uppercase">Order Summary</h2>
              <div className="space-y-4 mb-6">
                {summary.items.map((item) => (
                  <div key={`${item.productType}-${item.id}`} className="flex gap-4">
                    <img
                      src={`${IMAGE_BASE_URL}${item.image}` || '/placeholder.jpg'}
                      alt={item.title}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{item.title}</p>
                      <p className="text-gray-600 text-sm">Qty: {item.quantity}</p>
                      <p className="text-primary-600 font-semibold">₹{item.total}</p>
                    </div>
                  </div>
                ))}
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-semibold">₹{summary.subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping</span>
                    <span className="font-semibold">{summary.shipping === '0.00' ? 'Free' : `₹${summary.shipping}`}</span>
                  </div>
                  <div className="flex justify-between text-xl font-bold pt-2 border-t">
                    <span>Total</span>
                    <span className="text-primary-600">₹{summary.totalAmount}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checkout
