import { createContext, useContext, useState, useEffect } from 'react'
import { cartAPI } from '../utils/api'
import { useAuth } from './AuthContext'
import toast from 'react-hot-toast'

const CartContext = createContext()

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }
  return context
}

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(false)
  const [guestCartId, setGuestCartId] = useState(null)
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    initializeCart()
  }, [isAuthenticated])

  const initializeCart = async () => {
    // Get or create guest cart ID
    let gCartId = localStorage.getItem('guestCartId')
    
    if (!gCartId) {
      try {
        const response = await cartAPI.createGuestCart()
        gCartId = response.data.guestCartId
        localStorage.setItem('guestCartId', gCartId)
        setGuestCartId(gCartId)
      } catch (error) {
        console.error('Failed to create guest cart:', error)
      }
    } else {
      setGuestCartId(gCartId)
    }

    // Load cart based on auth status
    if (isAuthenticated) {
      await loadUserCart()
    } else if (gCartId) {
      await loadGuestCart(gCartId)
    }
  }

  const loadUserCart = async () => {
    try {
      setLoading(true)
      const response = await cartAPI.getCart()
      setCart(response.data)
    } catch (error) {
      console.error('Failed to load cart:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadGuestCart = async (gCartId) => {
    try {
      setLoading(true)
      const response = await cartAPI.getGuestCart(gCartId)
      setCart(response.data)
    } catch (error) {
      // If the stored guest cart no longer exists, recreate a new one
      if (error.response?.status === 404) {
        console.warn('Guest cart not found, creating a new one')
        localStorage.removeItem('guestCartId')
        setGuestCartId(null)
        await initializeCart()
      } else {
        console.error('Failed to load guest cart:', error)
      }
    } finally {
      setLoading(false)
    }
  }

  const addToCart = async (productType, itemId, quantity = 1) => {
    try {
      setLoading(true)
      if (isAuthenticated) {
        const response = await cartAPI.addToCart({ productType, itemId, quantity })
        setCart(response.data.cart)
        toast.success('Added to cart!')
      } else {
        const gCartId = guestCartId || localStorage.getItem('guestCartId')
        if (!gCartId) {
          await initializeCart()
          return
        }
        const response = await cartAPI.addToGuestCart(gCartId, { productType, itemId, quantity })
        setCart(response.data.cart)
        toast.success('Added to cart!')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add to cart')
      throw error
    } finally {
      setLoading(false)
    }
  }

  const updateCartItem = async (productType, itemId, quantity) => {
    try {
      setLoading(true)
      if (isAuthenticated) {
        const response = await cartAPI.updateCartItem({ productType, itemId, quantity })
        setCart(response.data.cart)
        toast.success('Cart updated!')
      } else {
        const gCartId = guestCartId || localStorage.getItem('guestCartId')
        const response = await cartAPI.updateGuestCartItem(gCartId, { productType, itemId, quantity })
        setCart(response.data.cart)
        toast.success('Cart updated!')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update cart')
      throw error
    } finally {
      setLoading(false)
    }
  }

  const removeFromCart = async (productType, itemId) => {
    try {
      setLoading(true)
      if (isAuthenticated) {
        await cartAPI.deleteCartItem(productType, itemId)
        await loadUserCart()
        toast.success('Item removed from cart')
      } else {
        const gCartId = guestCartId || localStorage.getItem('guestCartId')
        await cartAPI.deleteGuestCartItem(gCartId, productType, itemId)
        await loadGuestCart(gCartId)
        toast.success('Item removed from cart')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove item')
      throw error
    } finally {
      setLoading(false)
    }
  }

  const clearCart = async () => {
    try {
      setLoading(true)
      if (isAuthenticated) {
        await cartAPI.clearCart()
        setCart(null)
        toast.success('Cart cleared')
      } else {
        const gCartId = guestCartId || localStorage.getItem('guestCartId')
        // For guest cart, we can just reload it (items will be empty)
        await loadGuestCart(gCartId)
        toast.success('Cart cleared')
      }
    } catch (error) {
      toast.error('Failed to clear cart')
      throw error
    } finally {
      setLoading(false)
    }
  }

  const mergeCarts = async () => {
    try {
      const gCartId = localStorage.getItem('guestCartId')
      if (gCartId && isAuthenticated) {
        await cartAPI.mergeCarts(gCartId)
        localStorage.removeItem('guestCartId')
        setGuestCartId(null)
        await loadUserCart()
        toast.success('Cart merged successfully!')
      }
    } catch (error) {
      console.error('Failed to merge carts:', error)
    }
  }

  const getCartItemCount = () => {
    if (!cart || !cart.items) return 0
    return cart.items.reduce((sum, item) => sum + item.quantity, 0)
  }

  const getCartTotal = () => {
    if (!cart || !cart.items) return 0
    return cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        guestCartId,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        mergeCarts,
        loadUserCart,
        getCartItemCount,
        getCartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}
