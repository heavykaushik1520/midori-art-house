import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, GripVertical, Upload, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { categoryAPI, getApiErrorMessage, IMAGE_BASE_URL } from '../../utils/api'
import slugify from '../../utils/slugify'
import AdminImageLightbox from './AdminImageLightbox'

const toImageUrl = (value) => {
  if (!value) return '/placeholder.jpg'
  if (value.startsWith('http')) return value
  return `${IMAGE_BASE_URL}${value}`
}

const AddEditProductModal = ({ isOpen, mode = 'add', categoryId, product, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    thumbnailImage: '',
    imageGallery: [],
  })
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [dragIndex, setDragIndex] = useState(null)
  const [selectedPreviewIndex, setSelectedPreviewIndex] = useState(0)
  const [showLightbox, setShowLightbox] = useState(false)

  const isEdit = mode === 'edit'
  const slugPreview = useMemo(() => slugify(formData.name), [formData.name])

  useEffect(() => {
    if (!isOpen) return
    if (isEdit && product) {
      setFormData({
        name: product.name || '',
        description: product.description || '',
        price: product.price != null && product.price !== '' ? String(product.price) : '',
        thumbnailImage: product.thumbnailImage || '',
        imageGallery: Array.isArray(product.imageGallery) ? product.imageGallery : [],
      })
      setSelectedPreviewIndex(0)
      return
    }
    setFormData({
      name: '',
      description: '',
      price: '',
      thumbnailImage: '',
      imageGallery: [],
    })
    setSelectedPreviewIndex(0)
  }, [isEdit, isOpen, product])

  const uploadFiles = async (files, options = {}) => {
    const maxCount = options.maxCount || 10
    if (!files || files.length === 0) return []

    if (files.length > maxCount) {
      toast.error(`You can upload maximum ${maxCount} image(s) at a time`)
      return []
    }

    const invalidFile = files.find((file) => !file.type.startsWith('image/'))
    if (invalidFile) {
      toast.error('Only image files are allowed')
      return []
    }

    const tooLarge = files.find((file) => file.size > 10 * 1024 * 1024)
    if (tooLarge) {
      toast.error('Each image must be under 10MB')
      return []
    }

    const payload = new FormData()
    files.forEach((file) => payload.append('images', file))

    try {
      setUploading(true)
      const response = await categoryAPI.uploadImages(payload, { maxCount })
      return response.data?.urls || []
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to upload images'))
      return []
    } finally {
      setUploading(false)
    }
  }

  const handleThumbnailSelect = async (event) => {
    const files = Array.from(event.target.files || [])
    const uploaded = await uploadFiles(files.slice(0, 1))
    if (uploaded[0]) {
      setFormData((prev) => ({ ...prev, thumbnailImage: uploaded[0] }))
      toast.success('Thumbnail uploaded')
    }
    event.target.value = ''
  }

  const handleGallerySelect = async (event) => {
    const files = Array.from(event.target.files || [])
    if (!files.length) return
    const remaining = 10 - formData.imageGallery.length
    if (remaining <= 0) {
      toast.error('Gallery already has 10 images')
      event.target.value = ''
      return
    }
    const uploaded = await uploadFiles(files.slice(0, remaining))
    if (uploaded.length) {
      setFormData((prev) => ({
        ...prev,
        imageGallery: [...prev.imageGallery, ...uploaded].slice(0, 10),
      }))
      toast.success('Gallery images uploaded')
    }
    event.target.value = ''
  }

  const removeGalleryImage = (index) => {
    const nextLength = formData.imageGallery.length - 1
    setFormData((prev) => ({
      ...prev,
      imageGallery: prev.imageGallery.filter((_, i) => i !== index),
    }))
    if (nextLength <= 0) {
      setShowLightbox(false)
    }
    setSelectedPreviewIndex((prev) => Math.max(0, prev > index ? prev - 1 : prev))
  }

  const reorderGallery = (from, to) => {
    if (from === null || to === null || from === to) return
    setFormData((prev) => {
      const next = [...prev.imageGallery]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      return { ...prev, imageGallery: next }
    })
    setSelectedPreviewIndex((prev) => {
      if (prev === from) return to
      if (from < prev && prev <= to) return prev - 1
      if (to <= prev && prev < from) return prev + 1
      return prev
    })
  }

  const shiftSelectedImage = (direction) => {
    if (!formData.imageGallery.length) return
    const from = selectedPreviewIndex
    const to =
      direction === 'left'
        ? Math.max(0, selectedPreviewIndex - 1)
        : Math.min(formData.imageGallery.length - 1, selectedPreviewIndex + 1)
    reorderGallery(from, to)
  }

  const replaceSelectedImage = async (event) => {
    const files = Array.from(event.target.files || [])
    if (!files.length) return
    const uploaded = await uploadFiles(files.slice(0, 1), { maxCount: 1 })
    if (uploaded[0]) {
      setFormData((prev) => {
        const next = [...prev.imageGallery]
        next[selectedPreviewIndex] = uploaded[0]
        return { ...prev, imageGallery: next }
      })
      toast.success('Selected image replaced')
    }
    event.target.value = ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const name = formData.name.trim()
    if (!name) {
      toast.error('Product name is required')
      return
    }

    if (formData.imageGallery.length > 10) {
      toast.error('Gallery can have at most 10 images')
      return
    }
    const parsedPrice = Number.parseFloat(String(formData.price).trim())
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      toast.error('Price must be a non-negative number')
      return
    }

    const payload = {
      name,
      slug: slugify(name),
      description: formData.description?.trim() || null,
      price: Number(parsedPrice.toFixed(2)),
      thumbnailImage: formData.thumbnailImage || null,
      imageGallery: formData.imageGallery.length ? formData.imageGallery : null,
    }

    try {
      setSubmitting(true)
      if (isEdit && product?.id) {
        await categoryAPI.updateProduct(categoryId, product.id, payload, {
          existingProduct: product,
        })
        toast.success('Product updated successfully')
      } else {
        await categoryAPI.createProduct(categoryId, payload)
        toast.success('Product added successfully')
      }
      onSuccess?.()
      onClose?.()
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to save product'))
    } finally {
      setSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-xl bg-white shadow-xl p-5 sm:p-6">
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
            {isEdit ? 'Edit Product' : 'Add Product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="rounded-xl border border-primary-100 bg-primary-50/70 p-3 text-sm text-primary-900">
            <p className="font-semibold">Quick guide for smooth editing</p>
            <p className="mt-1 text-primary-800">
              Upload images, click any gallery image for larger preview, drag or use arrow buttons to reorder, then
              save.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Step 1 - Product Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                className="input-field"
                required
              />
            </div>
            <div className="rounded-lg bg-gray-50 border border-gray-200 p-3">
              <p className="text-xs text-gray-500">Slug preview</p>
              <p className="text-sm font-medium text-gray-800 break-all">{slugPreview || '-'}</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Step 2 - Description</label>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Step 3 - Price (INR) *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData((prev) => ({ ...prev, price: e.target.value }))}
                className="input-field"
                placeholder="0.00"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold mb-2">Step 4 - Thumbnail Image</label>
              <label className="block border-2 border-dashed border-gray-300 rounded-xl p-4 hover:border-primary-500 transition-colors cursor-pointer">
                <div className="flex items-center gap-2 text-gray-600 text-sm">
                  <Upload size={16} />
                  Upload thumbnail
                </div>
                <input type="file" accept="image/*" className="hidden" onChange={handleThumbnailSelect} />
              </label>

              {formData.thumbnailImage ? (
                <div className="mt-3 relative w-28 h-28 rounded-lg overflow-hidden border">
                  <img
                    src={toImageUrl(formData.thumbnailImage)}
                    alt="Thumbnail"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, thumbnailImage: '' }))}
                    className="absolute top-1 right-1 rounded-full bg-black/70 text-white p-1"
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : null}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-semibold">Step 5 - Gallery Images</label>
                <span className="text-xs px-2 py-1 rounded-full bg-primary-100 text-primary-700">
                  {formData.imageGallery.length} / 10
                </span>
              </div>
              <label className="block border-2 border-dashed border-gray-300 rounded-xl p-4 hover:border-primary-500 transition-colors cursor-pointer">
                <div className="flex items-center gap-2 text-gray-600 text-sm">
                  <Upload size={16} />
                  Upload gallery images
                </div>
                <input type="file" accept="image/*" multiple className="hidden" onChange={handleGallerySelect} />
              </label>

              {formData.imageGallery.length ? (
                <div className="mt-3 rounded-xl border border-stone-200 bg-stone-50 p-3">
                  <p className="text-xs text-stone-600 mb-2">
                    Selected image preview. Use arrows to reorder quickly or drag image cards below.
                  </p>
                  <div className="relative rounded-lg overflow-hidden border bg-white">
                    <img
                      src={toImageUrl(formData.imageGallery[selectedPreviewIndex])}
                      alt={`Selected gallery image ${selectedPreviewIndex + 1}`}
                      className="h-44 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLightbox(true)}
                      className="absolute bottom-2 right-2 rounded-md bg-black/70 px-2 py-1 text-xs font-semibold text-white hover:bg-black/85"
                    >
                      Full Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(selectedPreviewIndex)}
                      className="absolute top-2 right-2 rounded-full bg-red-600/90 text-white p-1.5 hover:bg-red-700"
                      aria-label="Delete selected gallery image"
                    >
                      <X size={12} />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => shiftSelectedImage('left')}
                        disabled={selectedPreviewIndex === 0}
                        className="rounded-md border border-stone-300 px-2.5 py-1.5 text-xs font-medium text-stone-700 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <span className="inline-flex items-center gap-1">
                          <ChevronLeft size={14} />
                          Move Left
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => shiftSelectedImage('right')}
                        disabled={selectedPreviewIndex === formData.imageGallery.length - 1}
                        className="rounded-md border border-stone-300 px-2.5 py-1.5 text-xs font-medium text-stone-700 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <span className="inline-flex items-center gap-1">
                          Move Right
                          <ChevronRight size={14} />
                        </span>
                      </button>
                    </div>
                    <label className="rounded-md border border-primary-300 bg-white px-2.5 py-1.5 text-xs font-medium text-primary-700 hover:bg-primary-50 cursor-pointer">
                      Replace Selected
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={replaceSelectedImage}
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <p className="mt-3 rounded-lg bg-stone-50 p-3 text-sm text-stone-600">
                  No gallery image yet. Upload at least one image to continue.
                </p>
              )}

              <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {formData.imageGallery.map((image, index) => (
                  <div
                    key={`${image}-${index}`}
                    className={`relative rounded-lg overflow-hidden border bg-white ${
                      selectedPreviewIndex === index ? 'ring-2 ring-primary-400 border-primary-400' : ''
                    }`}
                    draggable
                    onDragStart={() => setDragIndex(index)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      reorderGallery(dragIndex, index)
                      setDragIndex(null)
                    }}
                    onClick={() => setSelectedPreviewIndex(index)}
                  >
                    <img src={toImageUrl(image)} alt={`Gallery ${index + 1}`} className="w-full h-24 object-cover" />
                    <div className="absolute top-1 left-1 bg-black/65 text-white rounded-full p-1">
                      <GripVertical size={12} />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(index)}
                      className="absolute top-1 right-1 rounded-full bg-black/70 text-white p-1"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button type="submit" disabled={submitting || uploading} className="btn-primary flex-1">
              {submitting ? 'Saving...' : isEdit ? 'Update Product' : 'Add Product'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
          </div>
        </form>
      </div>

      <AdminImageLightbox
        isOpen={showLightbox}
        images={formData.imageGallery}
        selectedIndex={selectedPreviewIndex}
        onClose={() => setShowLightbox(false)}
        onSelect={setSelectedPreviewIndex}
        onDelete={removeGalleryImage}
        toImageUrl={toImageUrl}
      />
    </div>
  )
}

export default AddEditProductModal
