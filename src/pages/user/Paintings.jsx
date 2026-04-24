/* eslint-disable no-unused-vars */
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Search, Filter, Grid, List } from 'lucide-react'
import { productAPI } from '../../utils/api'
import ProductCard from '../../components/products/ProductCard'
import PaginationBar from '../../components/common/PaginationBar'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { usePaginatedSearchParams } from '../../hooks/usePaginatedSearchParams'

const Paintings = () => {
  const [paintings, setPaintings] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [totalPages, setTotalPages] = useState(1)
  const [sortBy, setSortBy] = useState('displayOrder')
  const [sortOrder, setSortOrder] = useState('ASC')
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
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
              {paintings.map((painting, idx) => (
                <ProductCard
                  key={painting.id}
                  item={painting}
                  path="/paintings"
                  index={idx}
                />
              ))}
            </div>

            <PaginationBar
              page={page}
              totalPages={totalPages}
              onPrevious={() => goToPage((p) => p - 1)}
              onNext={() => goToPage((p) => p + 1)}
              className="mt-2"
            />
          </>
        )}
      </div>
    </div>
  )
}

export default Paintings
