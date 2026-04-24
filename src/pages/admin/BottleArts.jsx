import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { productAPI, IMAGE_BASE_URL } from '../../utils/api'
import toast from 'react-hot-toast'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import PaginationBar from '../../components/common/PaginationBar'
import { usePaginatedSearchParams } from '../../hooks/usePaginatedSearchParams'
import AdminLegacyOrderButtons from '../../components/admin/AdminLegacyOrderButtons'

const AdminBottleArts = () => {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [reorderingId, setReorderingId] = useState(null)
  const [totalPages, setTotalPages] = useState(1)
  const navigate = useNavigate()
  const { page, goToPage } = usePaginatedSearchParams(totalPages, loading)

  const loadItems = async () => {
    try {
      setLoading(true)
      const response = await productAPI.getBottleArts({
        page,
        limit: 12,
        sortBy: 'displayOrder',
        sortOrder: 'ASC',
      })
      const data = response.data.data || response.data
      setItems(data.bottleArts || [])
      setTotalPages(data.totalPages || 1)
    } catch (error) {
      console.error('Failed to load bottle arts:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadItems()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page])

  const handleCreate = () => {
    navigate('/admin/products/bottleArt/new', { state: { from: '/admin/bottle-arts' } })
  }

  const handleEdit = (item) => {
    navigate(`/admin/products/bottleArt/${item.id}/edit`, { state: { from: '/admin/bottle-arts' } })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this bottle art?')) return
    try {
      await productAPI.deleteBottleArt(id)
      toast.success('Bottle art deleted successfully')
      loadItems()
    } catch (error) {
      toast.error('Failed to delete bottle art')
    }
  }

  const handleMoveOrder = async (id, direction) => {
    try {
      setReorderingId(id)
      const { data } = await productAPI.moveBottleArtOrder(id, direction)
      if (data?.unchanged) toast(data.message || 'No change')
      else toast.success(data?.message || 'Order updated')
      loadItems()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update order')
    } finally {
      setReorderingId(null)
    }
  }

  if (loading && items.length === 0) {
    return <LoadingSpinner />
  }

  return (
    <div className="max-w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 uppercase">Bottle Arts</h1>
          <Link
            to="/admin/product-order?tab=bottle-arts"
            className="mt-2 inline-block text-sm font-medium text-primary-700 hover:underline"
          >
            Drag-and-drop order (all bottle arts on one page)
          </Link>
        </div>
        <button
          onClick={handleCreate}
          className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center"
        >
          <Plus size={20} />
          <span>Add Bottle Art</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-8 sm:p-12 text-center">
          <p className="text-gray-500 text-base sm:text-lg mb-4">No bottle arts found</p>
          <button onClick={handleCreate} className="btn-primary">
            Add First Bottle Art
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-5 md:gap-6">
            {items.map((item) => {
              const imageUrl = item.thumbnailImage
                ? item.thumbnailImage.startsWith('http')
                  ? item.thumbnailImage
                  : `${IMAGE_BASE_URL}${item.thumbnailImage}`
                 : '/placeholder.jpg'
              

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <div className="aspect-square overflow-hidden bg-gray-100">
                    <img
                      src={imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = '/placeholder.jpg'
                      }}
                    />
                  </div>
                  <div className="p-4 md:p-5">
                    <AdminLegacyOrderButtons
                      disabled={reorderingId === item.id}
                      onMoveUp={() => handleMoveOrder(item.id, 'up')}
                      onMoveDown={() => handleMoveOrder(item.id, 'down')}
                    />
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 min-h-[3rem] uppercase text-sm md:text-base">
                      {item.title}
                    </h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="flex-1 btn-outline text-sm py-2 flex items-center justify-center gap-2"
                      >
                        <Edit size={16} />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <PaginationBar
            page={page}
            totalPages={totalPages}
            onPrevious={() => goToPage((p) => p - 1)}
            onNext={() => goToPage((p) => p + 1)}
            className="mt-6 md:mt-8"
          />
        </>
      )}
    </div>
  )
}

export default AdminBottleArts

