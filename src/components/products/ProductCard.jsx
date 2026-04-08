import { memo, useCallback, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { IMAGE_BASE_URL } from '../../utils/api'

const ProductCard = ({ item, path }) => {
  const imageUrl = useMemo(() => (
    item.thumbnailImage
      ? item.thumbnailImage.startsWith('http')
        ? item.thumbnailImage
        : `${IMAGE_BASE_URL}${item.thumbnailImage}`
      : '/placeholder.jpg'
  ), [item.thumbnailImage])

  const handleImageError = useCallback((e) => {
    e.target.src = '/placeholder.jpg'
  }, [])

  return (
    <Link to={`${path}/${item.id}`} className="card group product-card-enter">
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <img
          src={imageUrl}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 ease-out will-change-transform group-hover:scale-[1.06]"
          onError={handleImageError}
        />
       
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-primary-900 mb-2 line-clamp-2 min-h-[3rem] uppercase">{item.title}</h3>
        {item.medium && (
          <p className="text-sm text-gray-500">Medium: {item.medium}</p>
        )}
        {item.size && (
          <p className="text-sm text-gray-500">Size: {item.size}</p>
        )}
      </div>
    </Link>
  )
}

export default memo(ProductCard)
