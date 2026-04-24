import { useMemo, useState } from 'react'
import { X } from 'lucide-react'
import toast from 'react-hot-toast'
import { categoryAPI } from '../../utils/api'
import slugify from '../../utils/slugify'

const AddCategoryModal = ({ isOpen, onClose, onSuccess }) => {
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const slugPreview = useMemo(() => slugify(name), [name])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      toast.error('Category name is required')
      return
    }

    try {
      setSubmitting(true)
      await categoryAPI.createCategory({ name: trimmedName })
      toast.success('Category added successfully')
      setName('')
      onSuccess?.()
      onClose?.()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add category')
    } finally {
      setSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-xl bg-white shadow-xl p-5 sm:p-6">
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Add Category</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Category Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              placeholder="Enter category name"
              required
            />
          </div>

          <div className="rounded-lg bg-gray-50 border border-gray-200 p-3">
            <p className="text-xs text-gray-500">Slug preview</p>
            <p className="text-sm font-medium text-gray-800 break-all">{slugPreview || '-'}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button type="submit" disabled={submitting} className="btn-primary flex-1">
              {submitting ? 'Saving...' : 'Create Category'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddCategoryModal
