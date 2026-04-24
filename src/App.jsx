import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './contexts/AuthContext'
import { CartProvider } from './contexts/CartContext'
import { AdminAuthProvider } from './contexts/AdminAuthContext'

// User Routes
import UserLayout from './layouts/UserLayout'
import Home from './pages/user/Home'
import Paintings from './pages/user/Paintings'
import Jewellary from './pages/user/Jewellary'
import Crafts from './pages/user/Crafts'
import KeyHolders from './pages/user/KeyHolders'
import BottleArts from './pages/user/BottleArts'
import ProductDetail from './pages/user/ProductDetail'
import Login from './pages/user/Login'
import Signup from './pages/user/Signup'
import Contact from './pages/user/Contact'
import About from './pages/user/About'

// Admin Routes
import AdminLayout from './layouts/AdminLayout'
import AdminDashboard from './pages/admin/Dashboard'
import AdminPaintings from './pages/admin/Paintings'
import AdminJewellary from './pages/admin/Jewellary'
import AdminCrafts from './pages/admin/Crafts'
import AdminKeyHolders from './pages/admin/KeyHolders'
import AdminBottleArts from './pages/admin/BottleArts'
import AdminOrders from './pages/admin/Orders'
import AdminLogin from './pages/admin/AdminLogin'
import AdminUsers from './pages/admin/Users'
import AdminsPage from './pages/admin/Admins'
import AdminProductForm from './pages/admin/ProductForm'
import CategoryListPage from './pages/admin/CategoryListPage'
import ProductListPage from './pages/admin/ProductListPage'
import ProductReorderPage from './pages/admin/ProductReorderPage'
import CategoryPage from './pages/user/CategoryPage'
import CategoriesIndexPage from './pages/user/CategoriesIndexPage'
import CategoryProductPage from './pages/user/CategoryProductPage'
import ScrollToTop from './components/common/ScrollToTop'

function App() {
  return (
    <Router basename='/'>
      <ScrollToTop />
      <AuthProvider>
        <AdminAuthProvider>
          <CartProvider>
            <Toaster position="top-right" />
            <Routes>
              {/* User Routes */}
              <Route path="/" element={<UserLayout />}>
              <Route index element={<Home />} />
              <Route path="paintings" element={<Paintings />} />
              <Route path="paintings/:id" element={<ProductDetail productType="painting" />} />
              <Route path="jewellery" element={<Jewellary />} />
              <Route path="jewellery/:id" element={<ProductDetail productType="jewellery" />} />
              <Route path="crafts-and-paintings" element={<Crafts />} />
              <Route path="crafts-and-paintings/:id" element={<ProductDetail productType="craft" />} />
              <Route path="keyholders" element={<KeyHolders />} />
              <Route path="keyholders/:id" element={<ProductDetail productType="keyHolder" />} />
              <Route path="bottle-arts" element={<BottleArts />} />
              <Route path="bottle-arts/:id" element={<ProductDetail productType="bottleArt" />} />
              <Route path="login" element={<Login />} />
              <Route path="signup" element={<Signup />} />
              <Route path="about" element={<About />} />
              <Route path="contact" element={<Contact />} />
              <Route path="categories" element={<CategoriesIndexPage />} />
              <Route path="category/:slug" element={<CategoryPage />} />
              <Route path="category/:slug/product/:productSlug" element={<CategoryProductPage />} />
            </Route>

              {/* Admin Routes */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="paintings" element={<AdminPaintings />} />
                <Route path="jewellery" element={<AdminJewellary />} />
                <Route path="jewellary" element={<Navigate to="/admin/jewellery" replace />} />
                <Route path="crafts-and-paintings" element={<AdminCrafts />} />
                <Route path="keyholders" element={<AdminKeyHolders />} />
                <Route path="bottle-arts" element={<AdminBottleArts />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="admins" element={<AdminsPage />} />
                <Route path="products/:productType/new" element={<AdminProductForm />} />
                <Route path="products/:productType/:id/edit" element={<AdminProductForm />} />
                <Route path="categories" element={<CategoryListPage />} />
                <Route path="categories/:categoryId/:categoryName/products" element={<ProductListPage />} />
                <Route path="product-order" element={<ProductReorderPage />} />
              </Route>

              <Route path="/admin/login" element={<AdminLogin />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </CartProvider>
        </AdminAuthProvider>
      </AuthProvider>
    </Router>
  )
}

export default App
