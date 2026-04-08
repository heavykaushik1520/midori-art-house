import { useEffect, useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { productAPI } from '../../utils/api'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import toast from 'react-hot-toast'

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
    label: 'Craft',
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

const AdminProductForm = () => {
  const { productType, id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const config = typeConfig[productType]

  const isEditing = !!id

  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(!!isEditing)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    medium: '',
    size: '',
    careInstructions: '',
  })
  const [thumbnailImage, setThumbnailImage] = useState(null)
  const [images, setImages] = useState([])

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
          price: item.price || '',
          medium: item.medium || '',
          size: item.size || '',
          careInstructions: item.careInstructions || '',
        })
      } catch (error) {
        toast.error('Failed to load item')
      } finally {
        setInitialLoading(false)
      }
    }

    loadItem()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productType, id])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleThumbnailChange = (e) => {
    setThumbnailImage(e.target.files[0])
  }

  const handleImagesChange = (e) => {
    setImages(Array.from(e.target.files))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!config) return

    try {
      setLoading(true)

      const formDataToSend = new FormData()
      formDataToSend.append('title', formData.title)
      formDataToSend.append('description', formData.description)
      formDataToSend.append('price', formData.price)

      if (productType === 'painting') {
        if (formData.medium) formDataToSend.append('medium', formData.medium)
        if (formData.size) formDataToSend.append('size', formData.size)
      }

      if (productType === 'jewellery' || productType === 'keyHolder') {
        formDataToSend.append('careInstructions', formData.careInstructions)
      }

      if (thumbnailImage) {
        formDataToSend.append('thumbnailImage', thumbnailImage)
      }

      images.forEach((image) => {
        formDataToSend.append('images', image)
      })

      if (isEditing) {
        await config.update(id, formDataToSend)
        toast.success(`${config.label} updated successfully`)
      } else {
        await config.create(formDataToSend)
        toast.success(`${config.label} created successfully`)
      }

      const adminListPathByType = {
        painting: '/admin/paintings',
        jewellery: '/admin/jewellery',
        craft: '/admin/crafts',
        keyHolder: '/admin/keyholders',
        bottleArt: '/admin/bottle-arts',
      }
      const backTo = location.state?.from || adminListPathByType[productType] || '/admin'
      navigate(backTo, { replace: true })
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save item')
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6">
            <div>
              <label className="block text-sm font-semibold mb-2">Price (₹) *</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                step="0.01"
                min="0"
                className="input-field"
                required
              />
            </div>

            {productType === 'painting' && (
              <>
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
              </>
            )}
          </div>

          {(productType === 'jewellery' ) && (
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
              <input
                type="file"
                accept="image/*"
                onChange={handleThumbnailChange}
                className="input-field"
                required={!isEditing}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Gallery Images (Multiple) {!isEditing && '*'}
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImagesChange}
                className="input-field"
                required={!isEditing}
              />
              <p className="text-xs sm:text-sm text-gray-500 mt-1">Select multiple images (at least 1 required)</p>
            </div>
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
    </div>
  )
}

export default AdminProductForm

