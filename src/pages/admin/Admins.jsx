import { useEffect, useState } from 'react'
import { adminAPI } from '../../utils/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

const emptyForm = { name: '', email: '', password: '' }

const AdminsPage = () => {
  const [admins, setAdmins] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [currentAdminId, setCurrentAdminId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    loadAdmins()
  }, [])

  const loadAdmins = async () => {
    try {
      setLoading(true)
      const res = await adminAPI.getAdmins()
      setAdmins(res.data || [])
    } catch (error) {
      console.error('Failed to load admins:', error)
    } finally {
      setLoading(false)
    }
  }

  const openCreate = () => {
    setForm(emptyForm)
    setIsEditing(false)
    setCurrentAdminId(null)
    setModalOpen(true)
  }

  const openEdit = (admin) => {
    setForm({ name: admin.name || '', email: admin.email || '', password: '' })
    setIsEditing(true)
    setCurrentAdminId(admin.id)
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (isEditing && currentAdminId) {
        const payload = { name: form.name, email: form.email }
        await adminAPI.updateAdmin(currentAdminId, payload)
        toast.success('Admin updated')
      } else {
        await adminAPI.createAdmin(form)
        toast.success('Admin created')
      }
      setModalOpen(false)
      setForm(emptyForm)
      await loadAdmins()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to save admin'
      toast.error(message)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this admin?')) return
    try {
      await adminAPI.deleteAdmin(id)
      toast.success('Admin deleted')
      await loadAdmins()
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete admin'
      toast.error(message)
    }
  }

  if (loading && admins.length === 0) {
    return <LoadingSpinner />
  }

  return (
    <div className="max-w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 uppercase">Admins</h1>
          <p className="text-gray-600 mt-1 text-xs sm:text-sm">Manage admin accounts for the panel.</p>
        </div>
        <button onClick={openCreate} className="btn-primary w-full sm:w-auto">
          Add Admin
        </button>
      </div>

      {admins.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-8 sm:p-12 text-center">
          <p className="text-gray-500 text-base sm:text-lg mb-4">No admins found</p>
          <button onClick={openCreate} className="btn-primary">
            Add First Admin
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 md:px-6 py-3 md:py-4 text-left text-sm font-semibold text-gray-900">ID</th>
                  <th className="px-4 md:px-6 py-3 md:py-4 text-left text-sm font-semibold text-gray-900">Name</th>
                  <th className="px-4 md:px-6 py-3 md:py-4 text-left text-sm font-semibold text-gray-900">Email</th>
                  <th className="px-4 md:px-6 py-3 md:py-4 text-left text-sm font-semibold text-gray-900">Role</th>
                  <th className="px-4 md:px-6 py-3 md:py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {admins.map((admin) => (
                  <tr key={admin.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 md:px-6 py-3 md:py-4 text-sm font-semibold text-gray-900">#{admin.id}</td>
                    <td className="px-4 md:px-6 py-3 md:py-4 text-sm text-gray-700">{admin.name}</td>
                    <td className="px-4 md:px-6 py-3 md:py-4 text-sm text-gray-700 break-all">{admin.email}</td>
                    <td className="px-4 md:px-6 py-3 md:py-4 text-sm text-gray-700">{admin.role || 'admin'}</td>
                    <td className="px-4 md:px-6 py-3 md:py-4 text-sm">
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => openEdit(admin)}
                          className="text-primary-600 hover:text-primary-700 text-sm font-semibold transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(admin.id)}
                          className="text-red-600 hover:text-red-700 text-sm font-semibold transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-5 md:p-6">
            <h2 className="text-lg sm:text-xl font-bold mb-4 md:mb-5 uppercase">
              {isEditing ? 'Edit Admin' : 'Add Admin'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Email</label>
                <input
                  type="email"
                  className="input-field"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              {!isEditing && (
                <div>
                  <label className="block text-sm font-semibold mb-2">Password</label>
                  <input
                    type="password"
                    className="input-field"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                  />
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1">
                  {isEditing ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false)
                    setForm(emptyForm)
                  }}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminsPage

