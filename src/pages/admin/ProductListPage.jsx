import { useEffect, useState } from 'react'
import { Edit, ImagePlus, Plus, Trash2 } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { categoryAPI, IMAGE_BASE_URL, getApiErrorMessage } from '../../utils/api'
import AddEditProductModal from '../../components/admin/AddEditProductModal'
import AdminDraggableOrderList from '../../components/admin/AdminDraggableOrderList'

const getImageUrl = (value) => {
  if (!value) return '/placeholder.jpg'
  if (value.startsWith('http')) return value
  return `${IMAGE_BASE_URL}${value}`
}

const formatPrice = (value) => {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return 'N/A'
  return `₹ ${amount.toFixed(2)}`
}

const ProductListPage = () => {
  const { categoryId, categoryName } = useParams()
  const [category, setCategory] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [reordering, setReordering] = useState(false)
  const [galleryUpdatingId, setGalleryUpdatingId] = useState(null)

  const loadProducts = async () => {
    try {
      setLoading(true)
      const categoriesRes = await categoryAPI.getCategories()
      const currentCategory = (categoriesRes.data || []).find((c) => String(c.id) === String(categoryId))
      if (!currentCategory) {
        toast.error('Category not found')
        setCategory(null)
        setProducts([])
        return
      }

      const detailRes = await categoryAPI.getCategoryBySlug(currentCategory.slug)
      setCategory(detailRes.data)
      setProducts(detailRes.data?.products || [])
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to load products'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reload when route category id changes
  }, [categoryId])

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return
    try {
      await categoryAPI.deleteProduct(categoryId, id)
      toast.success('Product deleted successfully')
      loadProducts()
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to delete product'))
    }
  }

  const persistOrder = async (orderedProducts) => {
    const productIds = orderedProducts.map((p) => p.id)
    try {
      setReordering(true)
      await categoryAPI.reorderProducts(categoryId, productIds)
      setProducts(orderedProducts)
      toast.success('Display order saved')
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to save order'))
      loadProducts()
      throw error
    } finally {
      setReordering(false)
    }
  }

  const handleAppendGalleryImages = (product) => {
    const currentGalleryCount = Array.isArray(product.imageGallery) ? product.imageGallery.length : 0
    const remaining = 10 - currentGalleryCount
    if (remaining <= 0) {
      toast.error('This product already has 10 gallery images')
      return
    }

    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.multiple = true

    input.onchange = async (event) => {
      const selectedFiles = Array.from(event.target?.files || [])
      if (!selectedFiles.length) return

      const filesToUpload = selectedFiles.slice(0, remaining)
      if (selectedFiles.length > remaining) {
        toast(`Only ${remaining} image(s) can be added for this product`)
      }

      const payload = new FormData()
      filesToUpload.forEach((file) => payload.append('images', file))

      try {
        setGalleryUpdatingId(product.id)
        const uploadRes = await categoryAPI.uploadImages(payload, { maxCount: remaining })
        const uploadedUrls = uploadRes.data?.urls || []
        if (!uploadedUrls.length) {
          toast.error('No image was uploaded')
          return
        }

        await categoryAPI.appendProductGalleryImages(categoryId, product.id, uploadedUrls)
        toast.success(`${uploadedUrls.length} gallery image(s) added`)
        loadProducts()
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Failed to append gallery images'))
      } finally {
        setGalleryUpdatingId(null)
      }
    }

    input.click()
  }

  return (
    <div className="max-w-full">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 uppercase">Manage Products</h1>
          <p className="text-sm text-gray-600 mt-1">
            Category: <span className="font-semibold">{category?.name || categoryName}</span>
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Link
            to={`/admin/product-order?tab=category&categoryId=${encodeURIComponent(categoryId)}`}
            className="inline-flex items-center justify-center rounded-lg border border-primary-200 bg-primary-50 px-4 py-2 text-sm font-medium text-primary-900 hover:bg-primary-100/80"
          >
            Open reorder page
          </Link>
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null)
              setShowModal(true)
            }}
            className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center"
          >
            <Plus size={18} />
            Add Product
          </button>
        </div>
      </div>

      <div className="mb-4 rounded-lg border border-stone-200 bg-stone-50/80 px-4 py-3 text-sm text-stone-700">
        <strong className="font-semibold text-stone-900">How to change order:</strong> drag the grip handle on the
        left of each row. The new order is saved automatically when you release the row.
      </div>

      {loading ? (
        <p className="text-center text-stone-500 py-12">Loading…</p>
      ) : (
        <AdminDraggableOrderList
          items={products}
          disabled={reordering}
          emptyMessage="No products found"
          onPersist={persistOrder}
          renderItem={(product, index) => (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3 sm:flex-nowrap">
                <img
                  src={getImageUrl(product.thumbnailImage)}
                  alt={product.name}
                  className="h-14 w-14 shrink-0 rounded-lg border object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-900 truncate">{product.name}</p>
                  <p className="text-xs text-gray-500 truncate">{product.slug}</p>
                  <p className="text-xs font-medium text-primary-800 mt-0.5">{formatPrice(product.price)}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Gallery:{' '}
                    {(Array.isArray(product.imageGallery) && product.imageGallery.length) || 0} image(s)
                  </p>
                </div>
                <span className="shrink-0 rounded-md bg-stone-100 px-2 py-1 text-xs tabular-nums text-stone-600">
                  #{index + 1}
                </span>
              </div>
              <div className="flex shrink-0 items-center justify-end gap-2 border-t border-stone-100 pt-3 sm:border-t-0 sm:pt-0">
                <button
                  type="button"
                  onClick={() => handleAppendGalleryImages(product)}
                  className="p-2 rounded-md hover:bg-primary-50 text-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Add gallery images"
                  disabled={galleryUpdatingId === product.id}
                >
                  <ImagePlus size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(product)
                    setShowModal(true)
                  }}
                  className="p-2 rounded-md hover:bg-primary-50 text-primary-700"
                  aria-label="Edit product"
                >
                  <Edit size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(product.id)}
                  className="p-2 rounded-md hover:bg-red-50 text-red-600"
                  aria-label="Delete product"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          )}
        />
      )}

      <AddEditProductModal
        isOpen={showModal}
        mode={editingProduct ? 'edit' : 'add'}
        categoryId={categoryId}
        product={editingProduct}
        onClose={() => {
          setShowModal(false)
          setEditingProduct(null)
        }}
        onSuccess={loadProducts}
      />
    </div>
  )
}

export default ProductListPage
