import { useEffect, useState } from 'react'
import { Edit, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import { categoryAPI } from '../../utils/api'
import AddCategoryModal from '../../components/admin/AddCategoryModal'

const CategoryListPage = () => {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const navigate = useNavigate()

  const loadCategories = async () => {
    try {
      setLoading(true)
      const response = await categoryAPI.getCategories()
      const baseCategories = response.data || []
      const categoriesWithCount = await Promise.all(
        baseCategories.map(async (category) => {
          try {
            const details = await categoryAPI.getCategoryBySlug(category.slug)
            return {
              ...category,
              productCount: (details.data?.products || []).length,
            }
          } catch (error) {
            return { ...category, productCount: 0 }
          }
        })
      )
      setCategories(categoriesWithCount)
    } catch (error) {
      toast.error('Failed to load categories')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCategories()
  }, [])

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return
    try {
      await categoryAPI.deleteCategory(id)
      toast.success('Category deleted successfully')
      loadCategories()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete category')
    }
  }

  const handleEdit = async (category) => {
    const nextName = window.prompt('Update category name', category.name)
    if (!nextName || !nextName.trim()) return
    try {
      await categoryAPI.updateCategory(category.id, { name: nextName.trim() })
      toast.success('Category updated successfully')
      loadCategories()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update category')
    }
  }

  return (
    <div className="max-w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 uppercase">Categories</h1>
          <p className="mt-2 text-sm text-gray-600">
            Reorder products visually on the{' '}
            <Link to="/admin/product-order?tab=category" className="font-medium text-primary-700 hover:underline">
              Reorder products
            </Link>{' '}
            page (drag and drop).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center"
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">Name</th>
              <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">Slug</th>
              <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">Products</th>
              <th className="text-right px-4 py-3 text-sm font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {!loading && categories.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                  No categories found
                </td>
              </tr>
            ) : (
              categories.map((category) => (
                <tr key={category.id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-800">{category.name}</td>
                  <td className="px-4 py-3 text-gray-600">{category.slug}</td>
                  <td className="px-4 py-3 text-gray-600">{category.productCount || 0}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/admin/product-order?tab=category&categoryId=${category.id}`}
                        className="px-3 py-1.5 rounded-md text-xs border border-primary-200 bg-primary-50 text-primary-900 hover:bg-primary-100/80 inline-flex items-center justify-center"
                      >
                        Reorder
                      </Link>
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/categories/${category.id}/${category.name}/products`)}
                        className="px-3 py-1.5 rounded-md text-xs border hover:bg-gray-100"
                      >
                        Manage Products
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEdit(category)}
                        className="p-2 rounded-md hover:bg-primary-50 text-primary-700"
                        aria-label="Edit category"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(category.id)}
                        className="p-2 rounded-md hover:bg-red-50 text-red-600"
                        aria-label="Delete category"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AddCategoryModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={loadCategories}
      />
    </div>
  )
}

export default CategoryListPage
