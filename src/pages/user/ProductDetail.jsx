import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { productAPI, IMAGE_BASE_URL } from '../../utils/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

const ProductDetail = ({ productType }) => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)

  const loadProduct = useCallback(async () => {
    try {
      setLoading(true)
      let response
      switch (productType) {
        case 'painting':
          response = await productAPI.getPaintingById(id)
          break
        case 'jewellary':
        case 'jewellery':
          response = await productAPI.getjewelleryById(id)
          break
        case 'craft':
          response = await productAPI.getCraftById(id)
          break
        case 'keyHolder':
        case 'keyholder':
          response = await productAPI.getKeyHolderById(id)
          break
        case 'bottleArt':
        case 'bottle-art':
          response = await productAPI.getBottleArtById(id)
          break
        default:
          throw new Error('Invalid product type')
      }
      setItem(response.data.data || response.data)
    } catch (error) {
      console.error('Failed to load product:', error)
      toast.error('Product not found')
      navigate(-1)
    } finally {
      setLoading(false)
    }
  }, [id, navigate, productType])

  useEffect(() => {
    loadProduct()
  }, [loadProduct])

  if (loading) {
    return <LoadingSpinner />
  }

  if (!item) {
    return (
      <div className="section-padding text-center">
        <p className="text-gray-500">Product not found</p>
      </div>
    )
  }

  // Handle images
  let images = []
  const rawImages = item.images ?? item.galleryImage
  if (rawImages) {
    if (Array.isArray(rawImages)) {
      images = rawImages
    } else if (typeof rawImages === 'string') {
      try {
        images = JSON.parse(rawImages)
      } catch (e) {
        images = rawImages.split(',').filter(Boolean)
      }
    }
  }

  const mainImage = images[selectedImageIndex] || item.thumbnailImage
  const imageUrl = mainImage
    ? mainImage.startsWith('http')
      ? mainImage
      : `${IMAGE_BASE_URL}${mainImage}`
    : '/placeholder.jpg'

  return (
    <div className="section-padding bg-gray-50 min-h-screen">
      <div className="container-custom">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-primary-600 mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Back</span>
        </button>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="grid md:grid-cols-2 gap-4 sm:gap-6 md:gap-8 p-4 sm:p-6 md:p-8">
            {/* Images */}
            <div>
              <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 mb-4">
                <img
                  src={imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = '/placeholder.jpg'
                  }}
                />
              </div>
              {images.length > 1 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {images.map((img, idx) => {
                    const imgUrl = img.startsWith('http') ? img : `${IMAGE_BASE_URL}${img}`
                    return (
                      <button
                        key={idx}
                        onClick={() => setSelectedImageIndex(idx)}
                        className={`aspect-square rounded-lg overflow-hidden border-2 ${
                          selectedImageIndex === idx ? 'border-primary-600' : 'border-gray-200'
                        }`}
                      >
                        <img src={imgUrl} alt={`${item.title} ${idx + 1}`} className="w-full h-full object-cover" />
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Details */}
            <div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-900 mb-3 sm:mb-4 uppercase">{item.title}</h1>

              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2 uppercase">Description</h3>
                <div
                  className="prose max-w-none text-gray-600"
                  dangerouslySetInnerHTML={{ __html: item.description || '' }}
                />
              </div>

              {/* Type-specific details */}
              {productType === 'painting' && (
                <div className="mb-6 space-y-2">
                  {item.medium && (
                    <p className="text-gray-700">
                      <span className="font-semibold">Medium:</span> {item.medium}
                    </p>
                  )}
                  {item.size && (
                    <p className="text-gray-700">
                      <span className="font-semibold">Size:</span> {item.size}
                    </p>
                  )}
                </div>
              )}

              {(productType === 'jewellery' || productType === 'keyHolder') && item.careInstructions && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-2 uppercase">Care Instructions</h3>
                  <p className="text-gray-600 whitespace-pre-line">{item.careInstructions}</p>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetail
