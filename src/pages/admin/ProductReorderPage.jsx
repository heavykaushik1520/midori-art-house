import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ExternalLink, Info } from 'lucide-react'
import { categoryAPI, productAPI, IMAGE_BASE_URL, getApiErrorMessage } from '../../utils/api'
import AdminDraggableOrderList from '../../components/admin/AdminDraggableOrderList'
import LoadingSpinner from '../../components/common/LoadingSpinner'

const FETCH_LIMIT = 500

const LEGACY_TABS = [
  { id: 'paintings', label: 'Paintings', managePath: '/admin/paintings' },
  { id: 'jewellery', label: 'Jewellery', managePath: '/admin/jewellery' },
  { id: 'crafts', label: 'Crafts & Paintings', managePath: '/admin/crafts-and-paintings' },
  { id: 'keyholders', label: 'Key holders', managePath: '/admin/keyholders' },
  { id: 'bottle-arts', label: 'Bottle arts', managePath: '/admin/bottle-arts' },
]

const TAB_IDS = new Set([...LEGACY_TABS.map((t) => t.id), 'category'])

const getThumbSrc = (path) => {
  if (!path) return '/placeholder.jpg'
  if (path.startsWith('http')) return path
  return `${IMAGE_BASE_URL}${path}`
}

function extractLegacyRows(tabId, response) {
  const d = response.data?.data || response.data
  if (tabId === 'paintings') return d?.paintings || []
  if (tabId === 'jewellery') return d?.jewellaryItems || []
  if (tabId === 'crafts') return d?.craftItems || []
  if (tabId === 'keyholders') return d?.keyHolderItems || []
  if (tabId === 'bottle-arts') return d?.bottleArts || []
  return []
}

function toRowFromLegacy(item) {
  return {
    id: item.id,
    raw: item,
    title: item.title || `Item #${item.id}`,
    subtitle: item.price != null ? `₹ ${item.price}` : null,
    imageSrc: getThumbSrc(item.thumbnailImage),
  }
}

function toRowFromCategoryProduct(p) {
  return {
    id: p.id,
    raw: p,
    title: p.name || `Product #${p.id}`,
    subtitle: p.slug || null,
    imageSrc: getThumbSrc(p.thumbnailImage),
  }
}

export default function ProductReorderPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = (searchParams.get('tab') || 'paintings').toLowerCase()
  const categoryIdParam = searchParams.get('categoryId')

  const activeTab = TAB_IDS.has(tabParam) ? tabParam : 'paintings'
  const isCategoryMode = activeTab === 'category'

  const [categories, setCategories] = useState([])
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [totalCatalogSize, setTotalCatalogSize] = useState(0)
  const [categoryMeta, setCategoryMeta] = useState({ id: null, name: '', slug: '' })

  const setTabQuery = useCallback(
    (nextTab, categoryId = '') => {
      const next = new URLSearchParams()
      next.set('tab', nextTab)
      if (nextTab === 'category' && categoryId) next.set('categoryId', String(categoryId))
      setSearchParams(next, { replace: true })
    },
    [setSearchParams]
  )

  const loadCategoriesList = useCallback(async () => {
    try {
      const res = await categoryAPI.getCategories()
      setCategories(Array.isArray(res.data) ? res.data : [])
    } catch {
      setCategories([])
    }
  }, [])

  const loadLegacy = useCallback(async (tabId) => {
    const params = { page: 1, limit: FETCH_LIMIT, sortBy: 'displayOrder', sortOrder: 'ASC' }
    let res
    if (tabId === 'paintings') res = await productAPI.getPaintings(params)
    else if (tabId === 'jewellery') res = await productAPI.getjewellery(params)
    else if (tabId === 'crafts') res = await productAPI.getCrafts(params)
    else if (tabId === 'keyholders') res = await productAPI.getKeyHolders(params)
    else if (tabId === 'bottle-arts') res = await productAPI.getBottleArts(params)
    else res = { data: {} }

    const list = extractLegacyRows(tabId, res)
    const d = res.data?.data || res.data
    const total = Number(d?.totalItems) || list.length
    setTotalCatalogSize(total)
    setRows(list.map(toRowFromLegacy))
    setCategoryMeta({ id: null, name: '', slug: '' })
  }, [])

  const loadCategory = useCallback(async (categoryId) => {
    const idStr = String(categoryId)
    const catRes = await categoryAPI.getCategories()
    const baseList = Array.isArray(catRes.data) ? catRes.data : []
    setCategories(baseList)

    const cat = baseList.find((c) => String(c.id) === idStr)
    if (!cat?.slug) {
      toast.error('Category not found. Pick another category from the list.')
      setRows([])
      setTotalCatalogSize(0)
      setCategoryMeta({ id: null, name: '', slug: '' })
      return
    }

    const detail = await categoryAPI.getCategoryBySlug(cat.slug)
    const products = detail.data?.products || []
    setTotalCatalogSize(products.length)
    setRows(products.map(toRowFromCategoryProduct))
    setCategoryMeta({ id: cat.id, name: cat.name, slug: cat.slug })
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        if (isCategoryMode) {
          const cid = categoryIdParam && String(categoryIdParam).trim()
          if (!cid) {
            setRows([])
            setTotalCatalogSize(0)
            setCategoryMeta({ id: null, name: '', slug: '' })
            await loadCategoriesList()
            return
          }
          if (cancelled) return
          await loadCategory(cid)
        } else {
          await loadLegacy(activeTab)
        }
      } catch (e) {
        if (!cancelled) toast.error(getApiErrorMessage(e, 'Failed to load products'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [activeTab, categoryIdParam, isCategoryMode, loadCategory, loadLegacy, loadCategoriesList])

  const persistLegacy = async (tabId, ordered) => {
    const ids = ordered.map((r) => r.id)
    if (tabId === 'paintings') await productAPI.reorderPaintings(ids)
    else if (tabId === 'jewellery') await productAPI.reorderJewellery(ids)
    else if (tabId === 'crafts') await productAPI.reorderCrafts(ids)
    else if (tabId === 'keyholders') await productAPI.reorderKeyHolders(ids)
    else if (tabId === 'bottle-arts') await productAPI.reorderBottleArts(ids)
  }

  const handlePersist = async (orderedRows) => {
    setSaving(true)
    try {
      if (isCategoryMode) {
        if (!categoryMeta.id) throw new Error('Select a category first.')
        const ids = orderedRows.map((r) => r.id)
        await categoryAPI.reorderProducts(categoryMeta.id, ids)
      } else {
        await persistLegacy(activeTab, orderedRows)
      }
      setRows(orderedRows)
      toast.success('Display order saved')
    } catch (e) {
      toast.error(getApiErrorMessage(e, 'Could not save order'))
      throw e
    } finally {
      setSaving(false)
    }
  }

  const manageHref = useMemo(() => {
    if (isCategoryMode && categoryMeta.id) {
      const nameSeg = encodeURIComponent(categoryMeta.name || 'category')
      return `/admin/categories/${categoryMeta.id}/${nameSeg}/products`
    }
    const t = LEGACY_TABS.find((x) => x.id === activeTab)
    return t?.managePath || '/admin'
  }, [activeTab, categoryMeta.id, categoryMeta.name, isCategoryMode])

  const truncatedNotice = !isCategoryMode && totalCatalogSize > FETCH_LIMIT

  return (
    <div className="w-full max-w-4xl min-w-0 overflow-x-hidden">
      <div className="mb-6 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-bold text-stone-900 sm:text-3xl">Reorder products</h1>
          <p className="mt-1 max-w-2xl text-sm text-stone-600 [overflow-wrap:anywhere]">
            Drag items using the handle on the left. The new order is saved for the shop as soon as you drop an item.
            Use the tabs below to switch catalogs.
          </p>
        </div>
        <Link
          to={manageHref}
          className="inline-flex w-full max-w-full items-center justify-center gap-2 self-start rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-primary-800 shadow-sm transition hover:bg-stone-50 sm:w-auto"
        >
          <ExternalLink size={16} />
          <span className="[overflow-wrap:anywhere]">Open full manage page</span>
        </Link>
      </div>

      <div className="mb-6 flex gap-3 rounded-xl border border-primary-100 bg-primary-50/60 p-4 text-sm text-primary-950">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary-700" aria-hidden />
        <div className="min-w-0">
          <p className="break-words font-medium">Quick tips</p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-primary-900/90 [&_li]:[overflow-wrap:anywhere]">
            <li>Press the grip icon, hold, and move the row up or down.</li>
            <li>Wait for the green success message after each move (your order is then live).</li>
            <li>
              For adding, editing, or deleting products, use{' '}
              <span className="font-medium">Open full manage page</span> or the sidebar links you already use.
            </li>
          </ul>
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Fixed catalogs</p>
        <div className="flex min-w-0 flex-wrap gap-2">
          {LEGACY_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTabQuery(t.id)}
              className={`max-w-full truncate rounded-full px-4 py-2 text-sm font-medium transition ${
                !isCategoryMode && activeTab === t.id
                  ? 'bg-primary-600 text-white shadow-md shadow-primary-600/20'
                  : 'border border-stone-200 bg-white text-stone-700 hover:border-primary-200 hover:bg-primary-50/50'
              }`}
            >
              {t.label}
            </button>
          ))}
          <button
            type="button"
            onClick={async () => {
              let list = categories
              if (!list.length) {
                try {
                  const r = await categoryAPI.getCategories()
                  list = Array.isArray(r.data) ? r.data : []
                  setCategories(list)
                } catch {
                  list = []
                }
              }
              const first = list[0]
              if (first) setTabQuery('category', first.id)
              else toast.error('No categories yet. Add one under Categories & Products.')
            }}
            className={`max-w-full truncate rounded-full px-4 py-2 text-sm font-medium transition ${
              isCategoryMode
                ? 'bg-primary-600 text-white shadow-md shadow-primary-600/20'
                : 'border border-stone-200 bg-white text-stone-700 hover:border-primary-200 hover:bg-primary-50/50'
            }`}
          >
            Shop categories
          </button>
        </div>

        {isCategoryMode && (
          <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
            <label htmlFor="reorder-category" className="mb-2 block text-sm font-medium text-stone-800">
              Choose category
            </label>
            <select
              id="reorder-category"
              className="w-full max-w-md rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/25"
              value={categoryIdParam || ''}
              onChange={(e) => {
                const v = e.target.value
                if (v) setTabQuery('category', v)
              }}
            >
              <option value="">Select a category…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {categoryMeta.name ? (
              <p className="mt-2 text-xs text-stone-500 [overflow-wrap:anywhere]">
                Editing order for <span className="font-medium text-stone-700">{categoryMeta.name}</span> —{' '}
                {rows.length} product{rows.length === 1 ? '' : 's'}
              </p>
            ) : null}
          </div>
        )}
      </div>

      {truncatedNotice && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 [overflow-wrap:anywhere]">
          This list loads up to {FETCH_LIMIT} items ({totalCatalogSize} total). If you need to reorder beyond that,
          contact your developer to raise the limit safely.
        </div>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : (
        <AdminDraggableOrderList
          items={rows}
          disabled={saving || (isCategoryMode && !categoryIdParam)}
          emptyMessage={
            isCategoryMode && !categoryIdParam
              ? 'Choose a category above to load its products.'
              : 'No products in this list yet.'
          }
          onPersist={handlePersist}
          renderItem={(row, index) => (
            <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
              <img
                src={row.imageSrc}
                alt=""
                className="h-14 w-14 shrink-0 rounded-lg border border-stone-100 object-cover"
                onError={(e) => {
                  e.target.src = '/placeholder.jpg'
                }}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-stone-900">{row.title}</p>
                {row.subtitle ? <p className="truncate text-xs text-stone-500">{row.subtitle}</p> : null}
              </div>
              <span className="shrink-0 rounded-md bg-stone-100 px-2 py-1 text-xs tabular-nums text-stone-600">
                #{index + 1}
              </span>
            </div>
          )}
        />
      )}
    </div>
  )
}
