/* eslint-disable no-unused-vars */

import { useState, useEffect } from 'react'
import { Search } from 'lucide-react'
import { productAPI } from '../../utils/api'
import ProductCard from '../../components/products/ProductCard'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { usePaginatedSearchParams } from '../../hooks/usePaginatedSearchParams'

const KeyHolders = () => {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [totalPages, setTotalPages] = useState(1)
  const [sortBy, setSortBy] = useState('createdAt')
  const [sortOrder, setSortOrder] = useState('DESC')
  const { page, goToPage } = usePaginatedSearchParams(totalPages, loading)

  useEffect(() => {
    loadItems()
  }, [page, search, sortBy, sortOrder])

  const loadItems = async () => {
    try {
      setLoading(true)
      const params = { page, limit: 12, sortBy, sortOrder }
      if (search) params.search = search

      const response = await productAPI.getKeyHolders(params)
      const data = response.data.data || response.data
      setItems(data.keyHolderItems || data.keyHolders || [])
      setTotalPages(data.totalPages || 1)
    } catch (error) {
      console.error('Failed to load key holders:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    goToPage(1)
    loadItems()
  }

  if (loading && items.length === 0) {
    return <LoadingSpinner />
  }

  return (
    <div className="section-padding bg-gray-50 min-h-screen">
      <div className="container-custom">
        <div className="mb-6 sm:mb-8 mt-5">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-900 mb-3 sm:mb-4 uppercase">Key Holders</h1>
          <p className="text-sm sm:text-base text-gray-600">Functional and beautiful key holders</p>
        </div>

      
        {loading ? (
          <LoadingSpinner />
        ) : items.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No items found</p>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {items.map((item) => (
                <ProductCard key={item.id} item={item} productType="keyHolder" path="/keyholders" />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center gap-2">
                <button
                  onClick={() => goToPage((p) => p - 1)}
                  disabled={page === 1}
                  className="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                >
                  Previous
                </button>
                <span className="px-4 py-2">Page {page} of {totalPages}</span>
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

export default KeyHolders
