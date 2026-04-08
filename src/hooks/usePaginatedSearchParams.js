import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * Syncs list page index with the `page` search param (?page=2).
 * Omits `page` from the URL when page is 1.
 */
export function usePaginatedSearchParams(totalPages, loading) {
  const [searchParams, setSearchParams] = useSearchParams()
  const totalPagesRef = useRef(totalPages)
  totalPagesRef.current = totalPages

  const page = useMemo(() => {
    const raw = parseInt(searchParams.get('page') || '1', 10)
    if (!Number.isFinite(raw) || raw < 1) return 1
    return raw
  }, [searchParams])

  useEffect(() => {
    if (loading || totalPages < 1) return
    if (page > totalPages) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (totalPages <= 1) next.delete('page')
          else next.set('page', String(totalPages))
          return next
        },
        { replace: true }
      )
    }
  }, [loading, totalPages, page, setSearchParams])

  const goToPage = useCallback((updater) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        const current = Math.max(1, parseInt(next.get('page') || '1', 10) || 1)
        const rawNext = typeof updater === 'function' ? updater(current) : updater
        const max = Math.max(1, totalPagesRef.current)
        const clamped = Math.max(1, Math.min(max, rawNext))
        if (clamped <= 1) next.delete('page')
        else next.set('page', String(clamped))
        return next
      },
      { replace: false }
    )
  }, [setSearchParams])

  return { page, goToPage }
}
