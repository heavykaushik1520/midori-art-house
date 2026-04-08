import axios from 'axios'

// const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://artiststation.co.in/midori-art/api'

// Image base URL for serving uploaded images
export const IMAGE_BASE_URL = import.meta.env.VITE_IMAGE_BASE_URL || 'https://artiststation.co.in'



const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
// - Uses user token for customer-facing APIs
// - Uses admin token for admin-only APIs
api.interceptors.request.use(
  (config) => {
    const url = config.url || ''
    const method = (config.method || 'get').toLowerCase()

    // Heuristic to decide if this is an admin API call
    const isAdminEndpoint =
      url.startsWith('/auth/admin') || // admin auth
      url.startsWith('/admin') || // explicit admin namespace
      url.startsWith('/admins') || // admin CRUD
      // product management endpoints are admin-only for write operations
      (['post', 'put', 'delete'].includes(method) &&
        (url.startsWith('/paintings') ||
          url.startsWith('/jewellery') ||
          url.startsWith('/jewellary') ||
          url.startsWith('/crafts') ||
          url.startsWith('/keyholders') ||
          url.startsWith('/bottle-arts') ||   // <-- ADD THIS

          url.startsWith('/users'))) ||
      config._useAdminToken

    const tokenKey = isAdminEndpoint ? 'adminToken' : 'token'
    const token = localStorage.getItem(tokenKey)

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || ''
      const currentPath = window.location.pathname
      
      // Don't redirect if on login/signup page or if it's an auth endpoint
      const isOnAuthPage = currentPath.includes('/login') || currentPath.includes('/signup')
      const isAuthEndpoint = url.includes('/auth/user/signin') || url.includes('/auth/user/signup') || url.includes('/auth/user/me')
      
      if (isOnAuthPage || isAuthEndpoint) {
        // Just clear tokens, don't redirect
        if (url.startsWith('/auth/admin') || url.startsWith('/admin') || url.startsWith('/admins')) {
          localStorage.removeItem('adminToken')
        } else {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
        }
        return Promise.reject(error)
      }
      
      // Handle admin endpoints
      if (url.startsWith('/auth/admin') || url.startsWith('/admin') || url.startsWith('/admins')) {
        localStorage.removeItem('adminToken')
        return Promise.reject(error)
      }
      
      // For user endpoints, redirect to login with base path
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      const basePath = import.meta.env.BASE_URL?.replace(/\/$/, '') || '/'
      window.location.href = `${basePath}/login`
    }
    return Promise.reject(error)
  }
)

// User Auth APIs
export const authAPI = {
  signup: (data) => api.post('/auth/user/signup', data),
  signin: (data) => api.post('/auth/user/signin', data),
  getCurrentUser: () => api.get('/auth/user/me'),
}

// Admin Auth APIs
export const adminAuthAPI = {
  login: (data) => api.post('/auth/admin/login', data),
}

// Product APIs
export const productAPI = {
  getPaintings: (params) => api.get('/paintings', { params }),
  getPaintingById: (id) => api.get(`/paintings/${id}`),
  createPainting: (formData) => api.post('/paintings', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updatePainting: (id, formData) => api.put(`/paintings/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deletePainting: (id) => api.delete(`/paintings/${id}`),

  getjewellery: (params) => api.get('/jewellary', { params }),
  getjewelleryById: (id) => api.get(`/jewellary/${id}`),
  createjewellery: (formData) => api.post('/jewellary', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updatejewellery: (id, formData) => api.put(`/jewellary/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deletejewellery: (id) => api.delete(`/jewellary/${id}`),

  getCrafts: (params) => api.get('/crafts', { params }),
  getCraftById: (id) => api.get(`/crafts/${id}`),
  createCraft: (formData) => api.post('/crafts', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateCraft: (id, formData) => api.put(`/crafts/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteCraft: (id) => api.delete(`/crafts/${id}`),

  getKeyHolders: (params) => api.get('/keyholders', { params }),
  getKeyHolderById: (id) => api.get(`/keyholders/${id}`),
  createKeyHolder: (formData) => api.post('/keyholders', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateKeyHolder: (id, formData) => api.put(`/keyholders/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteKeyHolder: (id) => api.delete(`/keyholders/${id}`),

    getBottleArts: (params) => api.get('/bottle-arts', { params }),
  getBottleArtById: (id) => api.get(`/bottle-arts/${id}`),
  createBottleArt: (formData) => api.post('/bottle-arts', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateBottleArt: (id, formData) => api.put(`/bottle-arts/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteBottleArt: (id) => api.delete(`/bottle-arts/${id}`),
}

// Cart APIs
export const cartAPI = {
  getCart: () => api.get('/cart'),
  addToCart: (data) => api.post('/cart/add', data),
  updateCartItem: (data) => api.put('/cart/update', data),
  deleteCartItem: (productType, itemId) => api.delete(`/cart/${productType}/${itemId}`),
  clearCart: () => api.delete('/cart'),
  validateCheckout: () => api.get('/cart/validate-checkout'),

  // Guest Cart
  createGuestCart: () => api.post('/guest-cart'),
  getGuestCart: (guestCartId) => api.get(`/guest-cart/${guestCartId}`),
  addToGuestCart: (guestCartId, data) => api.post(`/guest-cart/${guestCartId}/add`, data),
  updateGuestCartItem: (guestCartId, data) => api.put(`/guest-cart/${guestCartId}/update`, data),
  deleteGuestCartItem: (guestCartId, productType, itemId) => api.delete(`/guest-cart/${guestCartId}/item/${productType}/${itemId}`),
  mergeCarts: (guestCartId) => api.post('/merge-carts', { guestCartId }),
}

// Order APIs
export const orderAPI = {
  createOrder: (data) => api.post('/order', data),
  getMyOrders: (params) => api.get('/order', { params }),
  getOrderById: (id) => api.get(`/order/${id}`),
  cancelOrder: (id) => api.put(`/order/${id}/cancel`),
}

// Admin Order APIs
export const adminOrderAPI = {
  getOrders: (params) => api.get('/admin/orders', { params, _useAdminToken: true }),
  getOrderById: (id) => api.get(`/admin/orders/${id}`, { _useAdminToken: true }),
}

// Checkout APIs
export const checkoutAPI = {
  getSummary: () => api.get('/checkout/summary'),
  validateAddress: (data) => api.post('/checkout/validate-address', data),
  getPaymentMethods: () => api.get('/checkout/payment-methods'),
}

// Admin Dashboard & User Management APIs
export const adminAPI = {
  getDashboardStats: () => api.get('/admin/dashboard/stats', { _useAdminToken: true }),

  // Admins CRUD
  createAdmin: (data) => api.post('/admins', data, { _useAdminToken: true }),
  getAdmins: () => api.get('/admins', { _useAdminToken: true }),
  getAdminById: (id) => api.get(`/admins/${id}`, { _useAdminToken: true }),
  updateAdmin: (id, data) => api.put(`/admins/${id}`, data, { _useAdminToken: true }),
  deleteAdmin: (id) => api.delete(`/admins/${id}`, { _useAdminToken: true }),

  // Customers (users) listing & details for admin
  getUsers: (params) => api.get('/admin/users', { params, _useAdminToken: true }),
  getUserProfile: (userId) => api.get(`/admin/users/${userId}`, { _useAdminToken: true }),
  getUserOrders: (userId) => api.get(`/admin/users/${userId}/orders`, { _useAdminToken: true }),
}

// Payment APIs
export const paymentAPI = {
  createRazorpayOrder: (orderId) => api.post('/payment/create-order', { orderId }),
  verifyPayment: (data) => api.post('/payment/verify-payment', data),
}

export default api
