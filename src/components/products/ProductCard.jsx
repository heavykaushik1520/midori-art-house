import { memo, useCallback, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { IMAGE_BASE_URL } from '../../utils/api'

const ProductCard = ({ item, path, linkTo, index = 0 }) => {
  const imageUrl = useMemo(
    () =>
      item.thumbnailImage
        ? item.thumbnailImage.startsWith('http')
          ? item.thumbnailImage
          : `${IMAGE_BASE_URL}${item.thumbnailImage}`
        : '/placeholder.jpg',
    [item.thumbnailImage]
  )

  const title = item.title || item.name || ''
  const formattedPrice = useMemo(() => {
    const amount = Number(item.price)
    if (!Number.isFinite(amount)) return null
    return `₹ ${amount.toFixed(2)}`
  }, [item.price])
  const to = linkTo || `${path}/${item.id}`

  const handleImageError = useCallback((e) => {
    e.target.src = '/placeholder.jpg'
  }, [])

  return (
    <Link
      to={to}
      className="group product-card-enter relative flex h-full min-h-0 flex-col text-left bg-white rounded-xl shadow-md overflow-hidden ring-1 ring-stone-200/60 transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-xl hover:ring-primary-300/50 active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
      style={{ animationDelay: `${Math.min(index * 45, 360)}ms` }}
    >
      <div className="relative aspect-square shrink-0 overflow-hidden bg-gradient-to-br from-stone-100 via-primary-50/20 to-stone-50">
        <img
          src={imageUrl}
          alt={title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
          onError={handleImageError}
        />
        <div className="pointer-events-none absolute bottom-2 right-2 z-10" aria-hidden>
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/60 bg-white/92 text-primary-800 shadow-md ring-1 ring-primary-900/10 backdrop-blur-sm transition-transform duration-300 ease-out group-active:scale-90 motion-safe:animate-[productCardFadeIn_400ms_ease-out] sm:h-9 sm:w-9">
            <Eye className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={2} />
          </span>
        </div>
      </div>
      <div className="border-t border-stone-100/90 bg-white p-2 sm:p-2.5 md:p-3">
        <h3 className="min-h-[2rem] min-w-0 w-full line-clamp-2 text-xs font-normal leading-snug text-gray-900 sm:min-h-[2.5rem] sm:text-sm md:text-[0.9375rem]">
          {title}
        </h3>
       
      </div>
    </Link>
  )
}

export default memo(ProductCard)
