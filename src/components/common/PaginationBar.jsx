import { ChevronLeft, ChevronRight } from 'lucide-react'

/**
 * Shared prev / page indicator / next control for list pages.
 * Returns null when totalPages <= 1.
 */
export default function PaginationBar({
  page,
  totalPages,
  onPrevious,
  onNext,
  className = '',
}) {
  if (totalPages <= 1) return null

  const iconBtn =
    'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-stone-500 transition-all duration-200 hover:bg-primary-50 hover:text-primary-800 active:scale-95 disabled:pointer-events-none disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-stone-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400/60 focus-visible:ring-offset-2 sm:h-10 sm:w-10'

  return (
    <nav
      className={`flex w-full justify-center ${className}`.trim()}
      aria-label="Pagination"
    >
      <div className="inline-flex items-center gap-1 rounded-full border border-stone-200/80 bg-white/85 py-1 pl-1 pr-1 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_4px_14px_rgba(64,99,66,0.06)] backdrop-blur-sm ring-1 ring-stone-100/80 sm:gap-1.5 sm:py-1.5 sm:pl-1.5 sm:pr-1.5">
        <button
          type="button"
          onClick={onPrevious}
          disabled={page <= 1}
          className={iconBtn}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={2} aria-hidden />
        </button>

        <div
          className="flex min-w-[4.5rem] items-center justify-center px-2 sm:min-w-[5.25rem] sm:px-3"
          aria-live="polite"
        >
          <span className="sr-only">
            Page {page} of {totalPages}
          </span>
          <span
            className="flex items-center gap-1.5 text-[11px] font-medium tabular-nums text-stone-500 sm:text-xs"
            aria-hidden
          >
            <span className="font-semibold text-primary-800">{page}</span>
            <span className="text-stone-300 font-light" aria-hidden>
              /
            </span>
            <span className="text-stone-600">{totalPages}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onNext}
          disabled={page >= totalPages}
          className={iconBtn}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={2} aria-hidden />
        </button>
      </div>
    </nav>
  )
}
