import { memo } from 'react'

const SKELETON_COUNT = 8

/**
 * Placeholder grid item matching ProductCard layout (square image + title lines).
 * Single pulse on the card reduces layout thrash; respects prefers-reduced-motion.
 */
function ProductCardSkeleton({ index = 0 }) {
  return (
    <div
      className="relative flex h-full min-h-0 flex-col overflow-hidden rounded-xl bg-white shadow-md ring-1 ring-stone-200/60 animate-pulse motion-reduce:animate-none"
      style={{ animationDelay: `${Math.min(index * 50, 400)}ms` }}
      aria-hidden
    >
      <div className="relative aspect-square shrink-0 bg-gradient-to-br from-stone-100 via-primary-50/20 to-stone-50">
        <div className="absolute inset-0 bg-stone-200/75" />
        <div className="pointer-events-none absolute bottom-2 right-2 z-10">
          <span className="block h-8 w-8 rounded-full border border-white/50 bg-stone-100/90 sm:h-9 sm:w-9" />
        </div>
      </div>
      <div className="border-t border-stone-100/90 bg-white p-2 sm:p-2.5 md:p-3">
        <div className="min-h-[2rem] space-y-2 sm:min-h-[2.5rem]">
          <div className="h-3 w-[92%] rounded-md bg-stone-200" />
          <div className="h-3 w-[68%] rounded-md bg-stone-200/85 sm:h-3.5" />
        </div>
      </div>
    </div>
  )
}

export default memo(ProductCardSkeleton)
export { SKELETON_COUNT }
