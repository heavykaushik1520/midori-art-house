import { X } from 'lucide-react'
import { IMAGE_BASE_URL } from '../../utils/api'

const getImageUrl = (value) => {
  if (!value) return '/placeholder.jpg'
  if (value.startsWith('http')) return value
  return `${IMAGE_BASE_URL}${value}`
}

const ProductDetailModal = ({ isOpen, product, onClose }) => {
  if (!isOpen || !product) return null

  const gallery = Array.isArray(product.imageGallery) ? product.imageGallery : []

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-xl bg-white shadow-xl p-5 sm:p-6">
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">{product.name}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <p className="text-gray-700 whitespace-pre-wrap mb-5">{product.description || 'No description available.'}</p>

        <div className="flex gap-3 overflow-x-auto pb-1">
          {gallery.length ? (
            gallery.map((image, index) => (
              <img
                key={`${image}-${index}`}
                src={getImageUrl(image)}
                alt={`${product.name} ${index + 1}`}
                className="h-40 w-56 sm:h-48 sm:w-72 rounded-lg object-cover border shrink-0"
              />
            ))
          ) : (
            <img
              src={getImageUrl(product.thumbnailImage)}
              alt={product.name}
              className="h-48 w-full rounded-lg object-cover border"
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default ProductDetailModal
