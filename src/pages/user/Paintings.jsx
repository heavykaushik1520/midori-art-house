/* eslint-disable no-unused-vars */
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Search, Filter, Grid, List } from 'lucide-react'
import { productAPI } from '../../utils/api'
import ProductCard from '../../components/products/ProductCard'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { usePaginatedSearchParams } from '../../hooks/usePaginatedSearchParams'

const Paintings = () => {
  const [paintings, setPaintings] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [totalPages, setTotalPages] = useState(1)
  const [sortBy, setSortBy] = useState('createdAt')
  const [sortOrder, setSortOrder] = useState('DESC')
  const { page, goToPage } = usePaginatedSearchParams(totalPages, loading)

  useEffect(() => {
    loadPaintings()
  }, [page, search, sortBy, sortOrder])

  const loadPaintings = async () => {
    try {
      setLoading(true)
      const params = {
        page,
        limit: 12,
        sortBy,
        sortOrder,
      }
      if (search) params.search = search

      const response = await productAPI.getPaintings(params)
      const data = response.data.data || response.data
      setPaintings(data.paintings || [])
      setTotalPages(data.totalPages || 1)
    } catch (error) {
      console.error('Failed to load paintings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    goToPage(1)
    loadPaintings()
  }

  if (loading && paintings.length === 0) {
    return <LoadingSpinner />
  }

  return (
    <div className="section-padding bg-gray-50 min-h-screen">
      <div className="container-custom">
        {/* Header */}
        <div className="mb-6 sm:mb-8 mt-5">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-900 mb-3 sm:mb-4 uppercase">Paintings</h1>
          <p className="text-sm sm:text-base text-gray-600">Discover our collection of handcrafted paintings</p>
        </div>

    

        {/* Products Grid */}
        {loading ? (
          <LoadingSpinner />
        ) : paintings.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No paintings found</p>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {paintings.map((painting) => (
                <ProductCard
                  key={painting.id}
                  item={painting}
                  productType="painting"
                  path="/paintings"
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2">
                <button
                  onClick={() => goToPage((p) => p - 1)}
                  disabled={page === 1}
                  className="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                >
                  Previous
                </button>
                <span className="px-4 py-2">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => goToPage((p) => p + 1)}
                  disabled={page === totalPages}
                  className="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default Paintings
