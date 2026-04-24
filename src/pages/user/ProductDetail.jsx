import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { productAPI, IMAGE_BASE_URL } from '../../utils/api'
import toast from 'react-hot-toast'
import ProductDetailPageSkeleton from '../../components/products/ProductDetailPageSkeleton'

const getImageUrl = (value) => {
  if (!value) return '/placeholder.jpg'
  if (value.startsWith('http')) return value
  return `${IMAGE_BASE_URL}${value}`
}

const LISTING_BY_TYPE = {
  painting: { path: '/paintings', label: 'Paintings' },
  jewellery: { path: '/jewellery', label: 'Jewellery' },
  jewellary: { path: '/jewellery', label: 'Jewellery' },
  craft: { path: '/crafts-and-paintings', label: 'Crafts & Paintings' },
  keyHolder: { path: '/keyholders', label: 'Key holders' },
  keyholder: { path: '/keyholders', label: 'Key holders' },
  bottleArt: { path: '/bottle-arts', label: 'Bottle arts' },
  'bottle-art': { path: '/bottle-arts', label: 'Bottle arts' },
}

function parseImageList(item) {
  if (!item) return []
  let images = []
  const rawImages = item.images ?? item.galleryImage
  if (rawImages) {
    if (Array.isArray(rawImages)) {
      images = rawImages
    } else if (typeof rawImages === 'string') {
      try {
        images = JSON.parse(rawImages)
      } catch {
        images = rawImages.split(',').filter(Boolean)
      }
    }
  }
  return images
}

const ProductDetail = ({ productType }) => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const thumbRowRef = useRef(null)
  const thumbBtnRefs = useRef([])

  const listing = LISTING_BY_TYPE[productType] || { path: '/', label: 'Home' }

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
      navigate(listing.path)
    } finally {
      setLoading(false)
    }
  }, [id, navigate, productType, listing.path])

  useEffect(() => {
    loadProduct()
  }, [loadProduct])

  const gallery = useMemo(() => {
    if (!item) return []
    const list = parseImageList(item)
    if (list.length) return list
    return [item.thumbnailImage].filter(Boolean)
  }, [item])

  useEffect(() => {
    setSelectedIndex(0)
    setLightboxIndex(null)
  }, [item?.id])

  useEffect(() => {
    if (!gallery.length) return
    setSelectedIndex((i) => Math.min(i, gallery.length - 1))
  }, [gallery.length])

  useEffect(() => {
    const el = thumbBtnRefs.current[selectedIndex]
    if (!el || !thumbRowRef.current) return
    el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [selectedIndex])

  const goPrev = useCallback(() => {
    setSelectedIndex((i) => (i === 0 ? gallery.length - 1 : i - 1))
  }, [gallery.length])

  const goNext = useCallback(() => {
    setSelectedIndex((i) => (i === gallery.length - 1 ? 0 : i + 1))
  }, [gallery.length])

  const lbPrev = useCallback(() => {
    if (lightboxIndex === null) return
    setLightboxIndex((i) => (i === 0 ? gallery.length - 1 : i - 1))
  }, [gallery.length, lightboxIndex])

  const lbNext = useCallback(() => {
    if (lightboxIndex === null) return
    setLightboxIndex((i) => (i === gallery.length - 1 ? 0 : i + 1))
  }, [gallery.length, lightboxIndex])

  useEffect(() => {
    if (lightboxIndex === null) return
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null)
      if (e.key === 'ArrowLeft') lbPrev()
      if (e.key === 'ArrowRight') lbNext()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxIndex, lbPrev, lbNext])

  useEffect(() => {
    if (lightboxIndex === null) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [lightboxIndex])

  const title = item?.title || ''

  const descriptionPlain =
    item?.description?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() || ''

  if (loading) {
    return <ProductDetailPageSkeleton />
  }

  if (!item) {
    return (
      <div className="section-padding min-h-screen pt-24 sm:pt-28">
        <div className="container-custom">
          <p className="text-gray-600 mb-4">Product not found.</p>
          <Link to={listing.path} className="btn-outline">
            Back to {listing.label}
          </Link>
        </div>
      </div>
    )
  }

  const mainSrc = gallery.length ? getImageUrl(gallery[selectedIndex]) : '/placeholder.jpg'

  const isPainting = productType === 'painting'
  const isJewelleryOrKey =
    productType === 'jewellery' ||
    productType === 'jewellary' ||
    productType === 'keyHolder' ||
    productType === 'keyholder'

  return (
    <div className="section-padding bg-gray-50 min-h-screen pt-24 sm:pt-28">
      <div className="container-custom">
        <div className="mb-5">
          <Link
            to={listing.path}
            className="text-primary-700 hover:text-primary-800 text-sm font-medium"
          >
            ← Back to {listing.label}
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 md:p-8">
          <h1 className="mb-4 break-words text-lg font-bold uppercase tracking-wide text-primary-900 leading-tight sm:mb-6 sm:text-2xl md:mb-8 md:text-3xl">
            {title}
          </h1>

          <div className="mx-auto max-w-4xl space-y-4 sm:space-y-5">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-stone-100 via-primary-50/30 to-stone-50 ring-1 ring-stone-200/90 shadow-inner">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setLightboxIndex(selectedIndex)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setLightboxIndex(selectedIndex)
                  }
                }}
                className="group/main relative flex aspect-[4/3] max-h-[min(72vh,640px)] w-full cursor-zoom-in items-center justify-center p-3 sm:p-6 md:p-8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                aria-label="Open full image preview"
              >
                <div
                  key={selectedIndex}
                  className="relative h-full w-full animate-[productCardFadeIn_380ms_ease-out]"
                >
                  <img
                    src={mainSrc}
                    alt={`${title} — image ${selectedIndex + 1} of ${gallery.length || 1}`}
                    className="mx-auto h-full max-h-full w-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/main:scale-[1.02]"
                    onError={(e) => {
                      e.target.src = '/placeholder.jpg'
                    }}
                  />
                </div>
                <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-black/[0.04] ring-inset" />
              </div>

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2.5 text-primary-800 shadow-md backdrop-blur-sm transition-all duration-200 hover:bg-white hover:shadow-lg active:scale-95 sm:left-3 md:left-4"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2.5 text-primary-800 shadow-md backdrop-blur-sm transition-all duration-200 hover:bg-white hover:shadow-lg active:scale-95 sm:right-3 md:right-4"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
                  </button>
                </>
              )}

              {gallery.length > 1 && (
                <div className="absolute bottom-2 right-3 rounded-full bg-black/45 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white/95 backdrop-blur-sm sm:bottom-3 sm:text-xs">
                  {selectedIndex + 1} / {gallery.length}
                </div>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="space-y-2">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500 sm:text-xs">
                  Gallery
                </p>
                <div
                  ref={thumbRowRef}
                  className="-mx-1 flex snap-x snap-mandatory gap-2.5 overflow-x-auto overscroll-x-contain px-1 pb-2 pt-1 [scrollbar-width:thin] sm:gap-3"
                  style={{ scrollbarColor: 'rgba(64 84 58 / 0.35) transparent' }}
                >
                  {gallery.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      ref={(el) => {
                        thumbBtnRefs.current[index] = el
                      }}
                      onClick={() => setSelectedIndex(index)}
                      className={`relative h-[4.5rem] w-[4.5rem] shrink-0 snap-start overflow-hidden rounded-xl transition-all duration-300 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 sm:h-24 sm:w-24 ${
                        index === selectedIndex
                          ? 'z-[1] scale-105 shadow-lg ring-2 ring-primary-500 ring-offset-2 ring-offset-white sm:scale-[1.06]'
                          : 'ring-1 ring-stone-200 opacity-[0.88] hover:opacity-100 hover:ring-primary-300'
                      }`}
                      aria-label={`Show image ${index + 1}`}
                      aria-current={index === selectedIndex ? 'true' : undefined}
                    >
                      <img
                        src={getImageUrl(image)}
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                      />
                      {index === selectedIndex && (
                        <span className="pointer-events-none absolute inset-0 bg-primary-600/10 mix-blend-multiply" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {descriptionPlain ? (
            <div
              className="product-detail-description prose prose-gray mt-8 max-w-3xl overflow-hidden text-gray-700 [overflow-wrap:anywhere] [&_*]:max-w-full [&_a]:break-all [&_li]:break-words [&_p]:break-words sm:mt-10"
              dangerouslySetInnerHTML={{ __html: item.description }}
            />
          ) : (
            <p className="mt-8 max-w-3xl whitespace-pre-wrap text-gray-700 sm:mt-10">
              No description available.
            </p>
          )}

          {isPainting && (item.medium || item.size) && (
            <div className="mt-8 max-w-3xl space-y-2 text-gray-700 sm:mt-10">
              {item.medium && (
                <p>
                  <span className="font-semibold uppercase tracking-wide text-stone-600 text-sm">
                    Medium:{' '}
                  </span>
                  {item.medium}
                </p>
              )}
              {item.size && (
                <p>
                  <span className="font-semibold uppercase tracking-wide text-stone-600 text-sm">
                    Size:{' '}
                  </span>
                  {item.size}
                </p>
              )}
            </div>
          )}

          {isJewelleryOrKey && item.careInstructions && (
            <div className="mt-8 max-w-3xl sm:mt-10">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500 sm:text-xs mb-2">
                Care instructions
              </p>
              <p className="text-gray-700 whitespace-pre-line">{item.careInstructions}</p>
            </div>
          )}
        </div>
      </div>

      {lightboxIndex !== null && gallery[lightboxIndex] && (
        <div
          className="fixed inset-0 z-[70] flex flex-col bg-black/88 backdrop-blur-md animate-[productCardFadeIn_240ms_ease-out]"
          role="dialog"
          aria-modal="true"
          aria-label="Image gallery"
        >
          <div className="flex shrink-0 items-center justify-end gap-2 px-3 py-3 sm:px-5">
            <span className="mr-auto text-xs font-medium uppercase tracking-widest text-white/70">
              {lightboxIndex + 1} / {gallery.length}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="rounded-full bg-white/95 p-2.5 text-black shadow-md ring-1 ring-black/10 transition-colors hover:bg-white"
              aria-label="Close"
            >
              <X size={22} strokeWidth={2.25} />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 sm:px-6">
            <button
              type="button"
              onClick={lbPrev}
              className="absolute left-2 z-10 rounded-full bg-white/15 p-2.5 text-white backdrop-blur-sm transition-all hover:bg-white/25 sm:left-4"
              aria-label="Previous"
            >
              <ChevronLeft size={26} />
            </button>
            <div
              key={lightboxIndex}
              className="flex max-h-full max-w-full items-center justify-center animate-[productCardFadeIn_280ms_ease-out]"
            >
              <img
                src={getImageUrl(gallery[lightboxIndex])}
                alt={`${title} ${lightboxIndex + 1}`}
                className="max-h-[min(52vh,520px)] w-auto max-w-full rounded-lg object-contain shadow-2xl sm:max-h-[min(58vh,600px)] md:max-h-[min(62vh,680px)]"
              />
            </div>
            <button
              type="button"
              onClick={lbNext}
              className="absolute right-2 z-10 rounded-full bg-white/15 p-2.5 text-white backdrop-blur-sm transition-all hover:bg-white/25 sm:right-4"
              aria-label="Next"
            >
              <ChevronRight size={26} />
            </button>
          </div>

          {gallery.length > 1 && (
            <div className="shrink-0 border-t border-white/10 bg-black/25 px-3 py-3 sm:py-4">
              <div className="mx-auto flex max-w-4xl gap-2 overflow-x-auto overscroll-x-contain px-1 pb-1 pt-1 [scrollbar-width:thin] sm:justify-center sm:gap-2.5">
                {gallery.map((image, index) => (
                  <button
                    key={`lb-${image}-${index}`}
                    type="button"
                    onClick={() => setLightboxIndex(index)}
                    className={`h-16 w-16 shrink-0 snap-center overflow-hidden rounded-lg transition-all duration-300 ease-out sm:h-[4.5rem] sm:w-[4.5rem] ${
                      index === lightboxIndex
                        ? 'scale-105 shadow-lg ring-2 ring-white ring-offset-2 ring-offset-black/40'
                        : 'opacity-70 ring-1 ring-white/25 hover:opacity-100'
                    }`}
                    aria-label={`Image ${index + 1}`}
                  >
                    <img src={getImageUrl(image)} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ProductDetail
