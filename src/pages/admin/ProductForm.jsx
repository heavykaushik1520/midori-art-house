import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { ChevronLeft, ChevronRight, GripVertical, Upload, X } from 'lucide-react'
import { getApiErrorMessage, IMAGE_BASE_URL, productAPI } from '../../utils/api'
import ReactQuill from 'react-quill-new'
import 'react-quill-new/dist/quill.snow.css'
import toast from 'react-hot-toast'
import AdminImageLightbox from '../../components/admin/AdminImageLightbox'

const typeConfig = {
  painting: {
    label: 'Painting',
    fetch: productAPI.getPaintingById,
    create: productAPI.createPainting,
    update: productAPI.updatePainting,
  },
  jewellery: {
    label: 'jewellery',
    fetch: productAPI.getjewelleryById,
    create: productAPI.createjewellery,
    update: productAPI.updatejewellery,
  },
  craft: {
    label: 'Craft And Paintings',
    fetch: productAPI.getCraftById,
    create: productAPI.createCraft,
    update: productAPI.updateCraft,
  },
  keyHolder: {
    label: 'Key Holder',
    fetch: productAPI.getKeyHolderById,
    create: productAPI.createKeyHolder,
    update: productAPI.updateKeyHolder,
  },
    bottleArt: {
    label: 'Bottle Art',
    fetch: productAPI.getBottleArtById,
    create: productAPI.createBottleArt,
    update: productAPI.updateBottleArt,
  },
}

const productTypeAliases = {
  'crafts-and-paintings': 'craft',
  crafts: 'craft',
  jewellary: 'jewellery',
  'key-holders': 'keyHolder',
  keyholders: 'keyHolder',
  'bottle-arts': 'bottleArt',
}

const AdminProductForm = () => {
  const { productType, id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const normalizedProductType = productTypeAliases[productType] || productType
  const config = typeConfig[normalizedProductType]

  const isEditing = !!id

  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(!!isEditing)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '0',
    medium: '',
    size: '',
    careInstructions: '',
  })
  const [existingThumbnail, setExistingThumbnail] = useState('')
  const [thumbnailImage, setThumbnailImage] = useState(null)
  const [thumbnailPreviewUrl, setThumbnailPreviewUrl] = useState('')
  const [galleryItems, setGalleryItems] = useState([])
  const [dragIndex, setDragIndex] = useState(null)
  const [selectedPreviewIndex, setSelectedPreviewIndex] = useState(0)
  const [showLightbox, setShowLightbox] = useState(false)
  const galleryItemsRef = useRef([])
  const thumbnailPreviewRef = useRef('')

  const currentGallery = galleryItems
  const selectedGalleryItem = currentGallery[selectedPreviewIndex] || null

  const thumbnailSrc = useMemo(() => {
    if (thumbnailPreviewUrl) return thumbnailPreviewUrl
    if (existingThumbnail) {
      if (existingThumbnail.startsWith('http')) return existingThumbnail
      return `${IMAGE_BASE_URL}${existingThumbnail}`
    }
    return ''
  }, [existingThumbnail, thumbnailPreviewUrl])

  const toGalleryImageUrl = (item) => {
    if (!item) return '/placeholder.jpg'
    if (item.kind === 'new') return item.previewUrl
    if (!item.value) return '/placeholder.jpg'
    if (item.value.startsWith('http')) return item.value
    return `${IMAGE_BASE_URL}${item.value}`
  }

  const revokeGalleryItemPreview = (item) => {
    if (item?.kind === 'new' && item.previewUrl) {
      URL.revokeObjectURL(item.previewUrl)
    }
  }

  useEffect(() => {
    if (!config) {
      toast.error('Invalid product type')
      navigate('/admin', { replace: true })
      return
    }

    const loadItem = async () => {
      if (!isEditing) return
      try {
        setInitialLoading(true)
        const res = await config.fetch(id)
        const item = res.data?.data || res.data
        if (!item) return
        setFormData({
          title: item.title || '',
          description: item.description || '',
          price: item.price != null && item.price !== '' ? String(item.price) : '0',
          medium: item.medium || '',
          size: item.size || '',
          careInstructions: item.careInstructions || '',
        })
        setExistingThumbnail(item.thumbnailImage || '')
        const existingGallery = Array.isArray(item.images)
          ? item.images
          : Array.isArray(item.galleryImage)
            ? item.galleryImage
            : []
        setGalleryItems(
          existingGallery.map((value, index) => ({
            kind: 'existing',
            value,
            key: `existing-${index}-${value}`,
          }))
        )
        setSelectedPreviewIndex(0)
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Failed to load item'))
      } finally {
        setInitialLoading(false)
      }
    }

    loadItem()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productType, id])

  useEffect(() => {
    if (isEditing) return
    setExistingThumbnail('')
    setGalleryItems([])
    setSelectedPreviewIndex(0)
  }, [isEditing])

  useEffect(() => {
    galleryItemsRef.current = galleryItems
  }, [galleryItems])

  useEffect(() => {
    thumbnailPreviewRef.current = thumbnailPreviewUrl
  }, [thumbnailPreviewUrl])

  useEffect(() => {
    return () => {
      if (thumbnailPreviewRef.current) {
        URL.revokeObjectURL(thumbnailPreviewRef.current)
      }
      galleryItemsRef.current.forEach((item) => revokeGalleryItemPreview(item))
    }
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleThumbnailChange = (e) => {
    const nextFile = e.target.files?.[0]
    if (!nextFile) return
    if (!nextFile.type.startsWith('image/')) {
      toast.error('Only image files are allowed')
      return
    }
    if (nextFile.size > 10 * 1024 * 1024) {
      toast.error('Thumbnail must be under 10MB')
      return
    }

    if (thumbnailPreviewUrl) {
      URL.revokeObjectURL(thumbnailPreviewUrl)
    }
    const previewUrl = URL.createObjectURL(nextFile)
    setThumbnailImage(nextFile)
    setThumbnailPreviewUrl(previewUrl)
    e.target.value = ''
  }

  const handleImagesChange = (e) => {
    const selectedFiles = Array.from(e.target.files || [])
    if (!selectedFiles.length) return

    const remaining = 10 - galleryItems.length
    if (remaining <= 0) {
      toast.error('Gallery already has 10 images')
      e.target.value = ''
      return
    }

    const validFiles = []
    for (const file of selectedFiles.slice(0, remaining)) {
      if (!file.type.startsWith('image/')) continue
      if (file.size > 10 * 1024 * 1024) continue
      validFiles.push(file)
    }

    if (!validFiles.length) {
      toast.error('Please select valid image files under 10MB')
      e.target.value = ''
      return
    }

    const nextItems = validFiles.map((file, idx) => ({
      kind: 'new',
      file,
      previewUrl: URL.createObjectURL(file),
      key: `new-${Date.now()}-${idx}-${file.name}`,
    }))

    setGalleryItems((prev) => [...prev, ...nextItems].slice(0, 10))
    e.target.value = ''
  }

  const removeGalleryImage = (index) => {
    const targetItem = galleryItems[index]
    if (!targetItem) return
    revokeGalleryItemPreview(targetItem)
    const nextLength = galleryItems.length - 1
    setGalleryItems((prev) => prev.filter((_, itemIndex) => itemIndex !== index))
    if (nextLength <= 0) {
      setShowLightbox(false)
    }
    setSelectedPreviewIndex((prev) => Math.max(0, prev > index ? prev - 1 : prev))
  }

  const reorderGallery = (from, to) => {
    if (from === null || to === null || from === to) return
    setGalleryItems((prev) => {
      const next = [...prev]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      return next
    })
    setSelectedPreviewIndex((prev) => {
      if (prev === from) return to
      if (from < prev && prev <= to) return prev - 1
      if (to <= prev && prev < from) return prev + 1
      return prev
    })
  }

  const shiftSelectedImage = (direction) => {
    if (!galleryItems.length) return
    const from = selectedPreviewIndex
    const to =
      direction === 'left'
        ? Math.max(0, selectedPreviewIndex - 1)
        : Math.min(galleryItems.length - 1, selectedPreviewIndex + 1)
    reorderGallery(from, to)
  }

  const replaceSelectedImage = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Only image files are allowed')
      event.target.value = ''
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Each image must be under 10MB')
      event.target.value = ''
      return
    }

    const targetItem = galleryItems[selectedPreviewIndex]
    if (!targetItem) {
      event.target.value = ''
      return
    }

    revokeGalleryItemPreview(targetItem)
    const nextItem = {
      kind: 'new',
      file,
      previewUrl: URL.createObjectURL(file),
      key: `replace-${Date.now()}-${file.name}`,
    }

    setGalleryItems((prev) => {
      const next = [...prev]
      next[selectedPreviewIndex] = nextItem
      return next
    })
    toast.success('Selected image replaced')
    event.target.value = ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!config) return

    try {
      setLoading(true)

      const formDataToSend = new FormData()
      if (!isEditing && !thumbnailImage) {
        toast.error('Thumbnail image is required')
        setLoading(false)
        return
      }
      formDataToSend.append('title', formData.title)
      formDataToSend.append('description', formData.description)
      formDataToSend.append(
        'price',
        formData.price !== '' && formData.price != null ? String(formData.price) : '0'
      )

      if (normalizedProductType === 'painting') {
        if (formData.medium) formDataToSend.append('medium', formData.medium)
        if (formData.size) formDataToSend.append('size', formData.size)
      }

      if (normalizedProductType === 'jewellery' || normalizedProductType === 'keyHolder') {
        formDataToSend.append('careInstructions', formData.careInstructions)
      }

      if (thumbnailImage) {
        formDataToSend.append('thumbnailImage', thumbnailImage)
      }

      const existingImages = galleryItems
        .filter((item) => item.kind === 'existing')
        .map((item) => item.value)
      const newImages = galleryItems
        .filter((item) => item.kind === 'new' && item.file)
        .map((item) => item.file)

      if (!galleryItems.length) {
        toast.error('At least one gallery image is required')
        setLoading(false)
        return
      }

      newImages.forEach((image) => {
        formDataToSend.append('images', image)
      })

      if (isEditing) {
        existingImages.forEach((imagePath) => {
          formDataToSend.append('existingImages', imagePath)
        })
        await config.update(id, formDataToSend)
        toast.success(`${config.label} updated successfully`)
      } else {
        await config.create(formDataToSend)
        toast.success(`${config.label} created successfully`)
      }

      const adminListPathByType = {
        painting: '/admin/paintings',
        jewellery: '/admin/jewellery',
        craft: '/admin/crafts-and-paintings',
        keyHolder: '/admin/keyholders',
        bottleArt: '/admin/bottle-arts',
      }
      const backTo = location.state?.from || adminListPathByType[normalizedProductType] || '/admin'
      navigate(backTo, { replace: true })
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to save item'))
    } finally {
      setLoading(false)
    }
  }

  if (!config) {
    return null
  }

  if (initialLoading) {
    return <div className="p-8">Loading {config.label.toLowerCase()}...</div>
  }

  return (
    <div className="max-w-5xl mx-auto py-4 sm:py-6 md:py-8">
      <div className="mb-4 sm:mb-5 md:mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 uppercase">
            {isEditing ? 'Edit' : 'Add'} {config.label}
          </h1>
          <p className="text-gray-600 mt-1 text-xs sm:text-sm">
            Use the editor below to add detailed description, paragraphs, and lists.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="btn-secondary w-full sm:w-auto"
        >
          Back
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md p-5 sm:p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6 md:space-y-6">
          <div className="rounded-xl border border-primary-100 bg-primary-50/70 p-3 text-sm text-primary-900">
            <p className="font-semibold">Image editing guide</p>
            <p className="mt-1 text-primary-800">
              Click any gallery image to preview. Drag or use arrows to reorder. Delete unwanted images and save.
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Description *</label>
            <div className="border rounded-lg overflow-hidden" style={{ minHeight: '200px', maxHeight: '400px' }}>
              <ReactQuill
                theme="snow"
                value={formData.description}
                onChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: value,
                  }))
                }
                style={{ minHeight: '200px' }}
              />
            </div>
            <style>{`
              .ql-container {
                min-height: 200px !important;
                max-height: 400px !important;
              }
              .ql-editor {
                min-height: 200px !important;
                font-size: 14px;
                line-height: 1.6;
              }
              @media (min-width: 640px) {
                .ql-editor {
                  font-size: 16px;
                  line-height: 1.8;
                }
              }
            `}</style>
          </div>

          {normalizedProductType === 'painting' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6">
              <div>
                <label className="block text-sm font-semibold mb-2">Medium</label>
                <input
                  type="text"
                  name="medium"
                  value={formData.medium}
                  onChange={handleChange}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Size</label>
                <input
                  type="text"
                  name="size"
                  value={formData.size}
                  onChange={handleChange}
                  className="input-field"
                />
              </div>
            </div>
          )}

          {normalizedProductType === 'jewellery' && (
            <div>
              <label className="block text-sm font-semibold mb-2">Care Instructions *</label>
              <textarea
                name="careInstructions"
                value={formData.careInstructions}
                onChange={handleChange}
                rows={6}
                className="input-field w-full"
                required
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6">
            <div>
              <label className="block text-sm font-semibold mb-2">
                Thumbnail Image {!isEditing && '*'}
              </label>
              <label className="block border-2 border-dashed border-gray-300 rounded-xl p-4 hover:border-primary-500 transition-colors cursor-pointer">
                <div className="flex items-center gap-2 text-gray-600 text-sm">
                  <Upload size={16} />
                  Upload thumbnail
                </div>
                <input
                  type="file"
                  name="thumbnailImage"
                  accept="image/*"
                  onChange={handleThumbnailChange}
                  className="hidden"
                />
              </label>
              {thumbnailSrc ? (
                <div className="mt-3 relative w-28 h-28 rounded-lg overflow-hidden border">
                  <img src={thumbnailSrc} alt="Thumbnail preview" className="w-full h-full object-cover" />
                  {thumbnailImage ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (thumbnailPreviewUrl) {
                          URL.revokeObjectURL(thumbnailPreviewUrl)
                        }
                        setThumbnailImage(null)
                        setThumbnailPreviewUrl('')
                      }}
                      className="absolute top-1 right-1 rounded-full bg-black/70 text-white p-1"
                    >
                      <X size={12} />
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-semibold">Gallery Images {!isEditing && '*'}</label>
                <span className="text-xs px-2 py-1 rounded-full bg-primary-100 text-primary-700">
                  {galleryItems.length} / 10
                </span>
              </div>
              <label className="block border-2 border-dashed border-gray-300 rounded-xl p-4 hover:border-primary-500 transition-colors cursor-pointer">
                <div className="flex items-center gap-2 text-gray-600 text-sm">
                  <Upload size={16} />
                  Upload gallery images
                </div>
                <input
                  type="file"
                  name="images"
                  accept="image/*"
                  multiple
                  onChange={handleImagesChange}
                  className="hidden"
                />
              </label>
              {galleryItems.length ? (
                <div className="mt-3 rounded-xl border border-stone-200 bg-stone-50 p-3">
                  <p className="text-xs text-stone-600 mb-2">
                    Selected image preview. You can drag cards or use buttons for reordering.
                  </p>
                  <div className="relative rounded-lg overflow-hidden border bg-white">
                    <img
                      src={toGalleryImageUrl(selectedGalleryItem)}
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
                        disabled={selectedPreviewIndex === galleryItems.length - 1}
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
                <p className="text-xs sm:text-sm text-gray-500 mt-2">Select at least 1 gallery image.</p>
              )}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {galleryItems.map((item, index) => (
              <div
                key={item.key}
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
                <img src={toGalleryImageUrl(item)} alt={`Gallery ${index + 1}`} className="w-full h-24 object-cover" />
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

          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 pt-4 md:pt-5">
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Saving...' : isEditing ? 'Update' : 'Create'}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      <AdminImageLightbox
        isOpen={showLightbox}
        images={galleryItems}
        selectedIndex={selectedPreviewIndex}
        onClose={() => setShowLightbox(false)}
        onSelect={setSelectedPreviewIndex}
        onDelete={removeGalleryImage}
        toImageUrl={toGalleryImageUrl}
      />
    </div>
  )
}

export default AdminProductForm

