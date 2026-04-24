import { memo } from 'react'

/**
 * Layout-aligned placeholder for catalog + category product detail pages.
 * Mirrors back link, card shell, title, optional price, main gallery, thumb strip, description block.
 */
function ProductDetailPageSkeleton({ showPrice = false }) {
  return (
    <div
      className="section-padding min-h-screen bg-gray-50 pt-24 sm:pt-28"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="container-custom">
        <span className="sr-only">Loading product</span>

        <div className="mb-5">
          <div
            className="h-4 w-40 max-w-[min(14rem,55vw)] rounded-md bg-stone-200/90 animate-pulse motion-reduce:animate-none sm:w-48"
            aria-hidden
          />
        </div>

        <div className="rounded-xl bg-white p-4 shadow-md sm:p-6 md:p-8">
          <div className="animate-pulse motion-reduce:animate-none">
            <div
              className="mb-4 h-7 max-w-[min(90%,28rem)] rounded-lg bg-stone-200 sm:mb-6 sm:h-9 md:mb-8 md:h-11 md:max-w-[32rem]"
              aria-hidden
            />
            {showPrice ? (
              <div
                className="mb-4 h-6 w-28 rounded-md bg-stone-200/85 sm:mb-5 sm:h-7 sm:w-32"
                aria-hidden
              />
            ) : null}

            <div className="mx-auto max-w-4xl space-y-4 sm:space-y-5">
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-stone-100 via-primary-50/30 to-stone-50 ring-1 ring-stone-200/90 shadow-inner">
                <div className="relative flex aspect-[4/3] max-h-[min(72vh,640px)] w-full items-center justify-center p-3 sm:p-6 md:p-8">
                  <div className="h-[58%] w-[78%] max-w-xl rounded-xl bg-stone-200/75 sm:h-[56%] sm:w-[72%]" aria-hidden />
                </div>
                <div
                  className="pointer-events-none absolute left-2 top-1/2 z-10 h-10 w-10 -translate-y-1/2 rounded-full bg-white/85 shadow-md sm:left-3 md:left-4 md:h-11 md:w-11"
                  aria-hidden
                />
                <div
                  className="pointer-events-none absolute right-2 top-1/2 z-10 h-10 w-10 -translate-y-1/2 rounded-full bg-white/85 shadow-md sm:right-3 md:right-4 md:h-11 md:w-11"
                  aria-hidden
                />
                <div
                  className="pointer-events-none absolute bottom-2 right-3 h-5 w-14 rounded-full bg-black/25 sm:bottom-3 sm:h-6 sm:w-16"
                  aria-hidden
                />
              </div>

              <div className="space-y-2">
                <div className="h-3 w-20 rounded bg-stone-200/90 sm:w-24" aria-hidden />
                <div className="-mx-1 flex gap-2.5 overflow-hidden px-1 pb-1 pt-1 sm:gap-3">
                  {Array.from({ length: 6 }, (_, i) => (
                    <div
                      key={i}
                      className="h-[4.5rem] w-[4.5rem] shrink-0 rounded-xl bg-stone-200/80 ring-1 ring-stone-200/80 sm:h-24 sm:w-24"
                      aria-hidden
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mx-auto mt-8 max-w-3xl space-y-2.5 sm:mt-10 sm:space-y-3" aria-hidden>
              <div className="h-3 w-full rounded-md bg-stone-200/90" />
              <div className="h-3 w-[96%] rounded-md bg-stone-200/85" />
              <div className="h-3 w-[88%] rounded-md bg-stone-200/80" />
              <div className="h-3 w-[72%] rounded-md bg-stone-200/75 sm:h-3.5" />
              <div className="h-3 w-[40%] rounded-md bg-stone-200/70 sm:h-3.5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default memo(ProductDetailPageSkeleton)
