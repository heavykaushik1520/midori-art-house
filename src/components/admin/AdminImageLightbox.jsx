import { ChevronLeft, ChevronRight, Trash2, X } from 'lucide-react'

const AdminImageLightbox = ({
  isOpen,
  images = [],
  selectedIndex = 0,
  onClose,
  onSelect,
  onDelete,
  toImageUrl,
}) => {
  if (!isOpen || !images.length) return null

  const currentIndex = Math.min(Math.max(selectedIndex, 0), images.length - 1)
  const activeImage = images[currentIndex]

  const goPrev = () => {
    if (!images.length) return
    onSelect?.((currentIndex - 1 + images.length) % images.length)
  }

  const goNext = () => {
    if (!images.length) return
    onSelect?.((currentIndex + 1) % images.length)
  }

  return (
    <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-5xl rounded-xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b bg-stone-50">
          <p className="text-sm font-semibold text-stone-800">
            Gallery preview {currentIndex + 1} / {images.length}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onDelete?.(currentIndex)}
              className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              <Trash2 size={14} />
              Delete
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-2 text-stone-600 hover:bg-stone-200"
              aria-label="Close preview"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="relative bg-black">
          <img
            src={toImageUrl(activeImage)}
            alt={`Gallery image ${currentIndex + 1}`}
            className="mx-auto max-h-[68vh] w-full object-contain"
          />
          {images.length > 1 ? (
            <>
              <button
                type="button"
                onClick={goPrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
                aria-label="Previous image"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={goNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
                aria-label="Next image"
              >
                <ChevronRight size={20} />
              </button>
            </>
          ) : null}
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-8 gap-2 p-3 bg-stone-100">
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => onSelect?.(index)}
              className={`rounded-md overflow-hidden border-2 ${
                index === currentIndex ? 'border-primary-600' : 'border-transparent'
              }`}
              aria-label={`Open image ${index + 1}`}
            >
              <img src={toImageUrl(image)} alt={`Thumb ${index + 1}`} className="h-12 w-full object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default AdminImageLightbox
