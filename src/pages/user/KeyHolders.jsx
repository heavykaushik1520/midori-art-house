/* eslint-disable no-unused-vars */

import { useState, useEffect } from 'react'
import { Search } from 'lucide-react'
import { productAPI } from '../../utils/api'
import ProductCard from '../../components/products/ProductCard'
import PaginationBar from '../../components/common/PaginationBar'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { usePaginatedSearchParams } from '../../hooks/usePaginatedSearchParams'

const KeyHolders = () => {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [totalPages, setTotalPages] = useState(1)
  const [sortBy, setSortBy] = useState('displayOrder')
  const [sortOrder, setSortOrder] = useState('ASC')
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
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
              {items.map((item, idx) => (
                <ProductCard key={item.id} item={item} path="/keyholders" index={idx} />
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

export default KeyHolders
