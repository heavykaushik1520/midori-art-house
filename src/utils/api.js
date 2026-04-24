import axios from 'axios'

// const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
// export const IMAGE_BASE_URL= import.meta.env.VITE_API_URL || 'http://localhost:3000'


 const API_BASE_URL = import.meta.env.VITE_API_URL 
 export const IMAGE_BASE_URL = import.meta.env.VITE_IMAGE_BASE_URL 
export const ADMIN_AUTH_CHANGED_EVENT = 'midori-admin-auth-changed'

function isBrowserRuntime() {
  return typeof window !== 'undefined'
}

function getBasePath() {
  const normalized = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
  return normalized || ''
}

function withBasePath(path) {
  const safePath = path.startsWith('/') ? path : `/${path}`
  return `${getBasePath()}${safePath}`
}

function emitAdminAuthChanged(detail) {
  if (!isBrowserRuntime()) return
  window.dispatchEvent(new CustomEvent(ADMIN_AUTH_CHANGED_EVENT, { detail }))
}

function persistAdminToken(token, reason = 'refresh') {
  if (!isBrowserRuntime() || typeof token !== 'string' || !token.trim()) return
  localStorage.setItem('adminToken', token)
  emitAdminAuthChanged({ token, reason })
}

function clearAdminToken(reason = 'logout') {
  if (!isBrowserRuntime()) return
  localStorage.removeItem('adminToken')
  emitAdminAuthChanged({ token: null, reason })
}

function isAdminRequest(config = {}) {
  const url = config.url || ''
  const method = (config.method || 'get').toLowerCase()

  return (
    url.startsWith('/auth/admin') ||
    url.startsWith('/admin') ||
    url.startsWith('/admins') ||
    (['post', 'put', 'delete'].includes(method) &&
      (url.startsWith('/paintings') ||
        url.startsWith('/jewellery') ||
        url.startsWith('/jewellary') ||
        url.startsWith('/crafts') ||
        url.startsWith('/keyholders') ||
        url.startsWith('/bottle-arts') ||
        url.startsWith('/users'))) ||
    config._useAdminToken
  )
}

function isAdminLoginRequest(url = '') {
  return url.includes('/auth/admin/login')
}

function isAdminUnauthorizedError(error) {
  const status = error?.response?.status
  if (status === 401 || status === 403) return true
  if (status !== 400) return false
  const message = String(error?.response?.data?.message || '').toLowerCase()
  return message.includes('invalid token') || message.includes('token expired')
}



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
    const isAdminEndpoint = isAdminRequest(config)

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
  (response) => {
    const rotatedAdminToken = response?.headers?.['x-auth-token']
    if (rotatedAdminToken && isAdminRequest(response.config)) {
      persistAdminToken(rotatedAdminToken, 'refresh')
    }
    return response
  },
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403 || error.response?.status === 400) {
      const url = error?.config?.url || ''
      const currentPath = window.location.pathname
      const isAdminEndpoint = isAdminRequest(error?.config || {})
      const onAdminLoginPage = currentPath.includes('/admin/login')
      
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
      
      // Handle admin endpoints. Only redirect for real auth/token failures.
      // Validation/server errors (e.g., 400 file upload issues) should stay on admin UI.
      if (isAdminEndpoint) {
        if (isAdminUnauthorizedError(error)) {
          const reason = isAdminLoginRequest(url) ? 'sync' : 'expired'
          clearAdminToken(reason)
          if (!onAdminLoginPage && !isAdminLoginRequest(url)) {
            window.location.href = withBasePath('/admin/login')
          }
        }
        return Promise.reject(error)
      }

      // For user endpoints, redirect to login with base path
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = withBasePath('/login')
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
  movePaintingOrder: (id, direction) =>
    api.put('/paintings/order', { id, direction }, { _useAdminToken: true }),

  getjewellery: (params) => api.get('/jewellary', { params }),
  getjewelleryById: (id) => api.get(`/jewellary/${id}`),
  createjewellery: (formData) => api.post('/jewellary', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updatejewellery: (id, formData) => api.put(`/jewellary/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deletejewellery: (id) => api.delete(`/jewellary/${id}`),
  moveJewelleryOrder: (id, direction) =>
    api.put('/jewellary/order', { id, direction }, { _useAdminToken: true }),

  getCrafts: (params) => api.get('/crafts', { params }),
  getCraftById: (id) => api.get(`/crafts/${id}`),
  createCraft: (formData) => api.post('/crafts', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateCraft: (id, formData) => api.put(`/crafts/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteCraft: (id) => api.delete(`/crafts/${id}`),
  moveCraftOrder: (id, direction) =>
    api.put('/crafts/order', { id, direction }, { _useAdminToken: true }),

  getKeyHolders: (params) => api.get('/keyholders', { params }),
  getKeyHolderById: (id) => api.get(`/keyholders/${id}`),
  createKeyHolder: (formData) => api.post('/keyholders', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateKeyHolder: (id, formData) => api.put(`/keyholders/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteKeyHolder: (id) => api.delete(`/keyholders/${id}`),
  moveKeyHolderOrder: (id, direction) =>
    api.put('/keyholders/order', { id, direction }, { _useAdminToken: true }),

  getBottleArts: (params) => api.get('/bottle-arts', { params }),
  getBottleArtById: (id) => api.get(`/bottle-arts/${id}`),
  createBottleArt: (formData) => api.post('/bottle-arts', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateBottleArt: (id, formData) => api.put(`/bottle-arts/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteBottleArt: (id) => api.delete(`/bottle-arts/${id}`),
  moveBottleArtOrder: (id, direction) =>
    api.put('/bottle-arts/order', { id, direction }, { _useAdminToken: true }),

  /** Bulk reorder (drag-and-drop): productIds must list every item in that catalog exactly once. */
  reorderPaintings: (productIds) =>
    api.put('/paintings/reorder', { productIds }, { _useAdminToken: true }),
  reorderJewellery: (productIds) =>
    api.put('/jewellary/reorder', { productIds }, { _useAdminToken: true }),
  reorderCrafts: (productIds) =>
    api.put('/crafts/reorder', { productIds }, { _useAdminToken: true }),
  reorderKeyHolders: (productIds) =>
    api.put('/keyholders/reorder', { productIds }, { _useAdminToken: true }),
  reorderBottleArts: (productIds) =>
    api.put('/bottle-arts/reorder', { productIds }, { _useAdminToken: true }),
}

const MAX_GALLERY_IMAGES = 10

function createClientInputError(message) {
  const error = new Error(message)
  error.isClientInputError = true
  return error
}

function normalizeId(value, label) {
  const id = Number(value)
  if (!Number.isInteger(id) || id < 1) {
    throw createClientInputError(`${label} must be a positive integer.`)
  }
  return id
}

function normalizeName(value, fallback = '') {
  const next = typeof value === 'string' ? value.trim() : fallback
  return next
}

function normalizeOptionalText(value) {
  if (value == null) return null
  if (typeof value !== 'string') return null
  const next = value.trim()
  return next || null
}

function normalizePrice(value) {
  const parsed =
    typeof value === 'string' ? Number.parseFloat(value.trim()) : Number(value)

  if (!Number.isFinite(parsed) || parsed < 0) {
    throw createClientInputError('Product price must be a non-negative number.')
  }

  return Number(parsed.toFixed(2))
}

function normalizeImageGallery(value, { allowNull = true } = {}) {
  if (value == null) return allowNull ? null : []
  if (!Array.isArray(value)) {
    throw createClientInputError('imageGallery must be an array.')
  }

  const cleaned = value
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean)

  if (cleaned.length > MAX_GALLERY_IMAGES) {
    throw createClientInputError(`imageGallery can have at most ${MAX_GALLERY_IMAGES} images.`)
  }

  return cleaned.length ? cleaned : allowNull ? null : []
}

function buildProductPayload(data = {}, options = {}) {
  const existing = options.existingProduct || {}
  const merged = { ...existing, ...data }

  const name = normalizeName(merged.name)
  if (!name) {
    throw createClientInputError('Product name is required.')
  }

  return {
    name,
    slug: normalizeName(merged.slug) || null,
    description: normalizeOptionalText(merged.description),
    price: normalizePrice(merged.price),
    thumbnailImage: normalizeOptionalText(merged.thumbnailImage),
    imageGallery: normalizeImageGallery(merged.imageGallery),
  }
}

// Dynamic Category + Product APIs
export const categoryAPI = {
  // Public
  getCategories: () => api.get('/categories'),
  getCategoryBySlug: (slug) => {
    const safeSlug = normalizeName(slug)
    if (!safeSlug) throw createClientInputError('Category slug is required.')
    return api.get(`/categories/${safeSlug}`)
  },
  getCategoryById: async (categoryId) => {
    const safeId = normalizeId(categoryId, 'Category id')
    const response = await api.get('/categories')
    const categories = response.data || []
    const category = categories.find((item) => Number(item.id) === safeId)
    if (!category) {
      throw createClientInputError('Category not found.')
    }
    return categoryAPI.getCategoryBySlug(category.slug)
  },

  // Admin category
  createCategory: (data = {}) => {
    const name = normalizeName(data.name)
    if (!name) throw createClientInputError('Category name is required.')
    return api.post('/admin/categories', { name }, { _useAdminToken: true })
  },
  updateCategory: (id, data = {}) => {
    const safeId = normalizeId(id, 'Category id')
    const name = normalizeName(data.name)
    if (!name) throw createClientInputError('Category name is required.')
    return api.put(`/admin/categories/${safeId}`, { name }, { _useAdminToken: true })
  },
  deleteCategory: (id) => {
    const safeId = normalizeId(id, 'Category id')
    return api.delete(`/admin/categories/${safeId}`, { _useAdminToken: true })
  },

  // Admin products nested under category
  createProduct: (categoryId, data = {}, options = {}) => {
    const safeCategoryId = normalizeId(categoryId, 'Category id')
    const payload = buildProductPayload(data, options)
    return api.post(`/admin/categories/${safeCategoryId}/products`, payload, { _useAdminToken: true })
  },
  updateProduct: (categoryId, id, data = {}, options = {}) => {
    const safeCategoryId = normalizeId(categoryId, 'Category id')
    const safeProductId = normalizeId(id, 'Product id')
    const payload = buildProductPayload(data, options)
    return api.put(`/admin/categories/${safeCategoryId}/products/${safeProductId}`, payload, {
      _useAdminToken: true,
    })
  },
  saveProduct: (categoryId, data = {}, options = {}) => {
    if (options.productId == null) {
      return categoryAPI.createProduct(categoryId, data, options)
    }
    return categoryAPI.updateProduct(categoryId, options.productId, data, options)
  },
  reorderProducts: (categoryId, productIds) => {
    const safeCategoryId = normalizeId(categoryId, 'Category id')
    if (!Array.isArray(productIds) || !productIds.length) {
      throw createClientInputError('productIds must be a non-empty array.')
    }
    const normalized = productIds.map((id) => normalizeId(id, 'Product id'))
    return api.put(
      `/admin/categories/${safeCategoryId}/products/reorder`,
      { productIds: normalized },
      { _useAdminToken: true }
    )
  },
  deleteProduct: (categoryId, id) => {
    const safeCategoryId = normalizeId(categoryId, 'Category id')
    const safeProductId = normalizeId(id, 'Product id')
    return api.delete(`/admin/categories/${safeCategoryId}/products/${safeProductId}`, { _useAdminToken: true })
  },
  removeGalleryImageByIndex: (categoryId, id, existingProduct, imageIndex) => {
    if (!existingProduct) {
      throw createClientInputError('existingProduct is required for gallery updates.')
    }
    const gallery = Array.isArray(existingProduct.imageGallery) ? existingProduct.imageGallery : []
    if (!gallery.length) {
      throw createClientInputError('No gallery images to remove.')
    }
    if (!Number.isInteger(imageIndex) || imageIndex < 0 || imageIndex >= gallery.length) {
      throw createClientInputError('Invalid image index.')
    }
    const nextGallery = gallery.filter((_, index) => index !== imageIndex)
    return categoryAPI.updateProduct(
      categoryId,
      id,
      { imageGallery: nextGallery.length ? nextGallery : null },
      { existingProduct }
    )
  },
  replaceGalleryImageByIndex: (categoryId, id, existingProduct, imageIndex, nextImageUrl) => {
    if (!existingProduct) {
      throw createClientInputError('existingProduct is required for gallery updates.')
    }
    const imageUrl = normalizeName(nextImageUrl)
    if (!imageUrl) {
      throw createClientInputError('Replacement image URL is required.')
    }
    const gallery = Array.isArray(existingProduct.imageGallery) ? [...existingProduct.imageGallery] : []
    if (!Number.isInteger(imageIndex) || imageIndex < 0 || imageIndex >= gallery.length) {
      throw createClientInputError('Invalid image index.')
    }
    gallery[imageIndex] = imageUrl
    return categoryAPI.updateProduct(categoryId, id, { imageGallery: gallery }, { existingProduct })
  },
  appendProductGalleryImages: (categoryId, id, imageUrls = []) => {
    const safeCategoryId = normalizeId(categoryId, 'Category id')
    const safeProductId = normalizeId(id, 'Product id')
    const normalizedUrls = (Array.isArray(imageUrls) ? imageUrls : [imageUrls])
      .map((item) => normalizeName(item))
      .filter(Boolean)

    if (!normalizedUrls.length) {
      throw createClientInputError('At least one image URL is required.')
    }

    if (normalizedUrls.length > MAX_GALLERY_IMAGES) {
      throw createClientInputError(`You can append maximum ${MAX_GALLERY_IMAGES} image(s) at once.`)
    }

    return api.post(
      `/admin/categories/${safeCategoryId}/products/${safeProductId}/gallery-images`,
      { imageUrls: normalizedUrls },
      { _useAdminToken: true }
    )
  },

  // Upload
  uploadImages: (formData, options = {}) => {
    const maxCount = options.maxCount || MAX_GALLERY_IMAGES
    const fileCount = typeof formData?.getAll === 'function' ? formData.getAll('images').length : 0
    if (fileCount > maxCount) {
      throw createClientInputError(`You can upload maximum ${maxCount} image(s) at once.`)
    }
    return api.post('/admin/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      _useAdminToken: true,
    })
  },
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

/** Human-readable message from axios error responses (admin + public). */
export function getApiErrorMessage(error, fallback = 'Something went wrong') {
  if (!error) return fallback
  const data = error.response?.data
  if (data != null) {
    if (typeof data.message === 'string' && data.message.trim()) return data.message
    if (typeof data.error === 'string' && data.error.trim()) return data.error
  }
  if (typeof error.message === 'string' && error.message.trim()) return error.message
  return fallback
}

export default api
