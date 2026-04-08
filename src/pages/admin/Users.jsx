import { useEffect, useState } from 'react'
import { adminAPI } from '../../utils/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'

const AdminUsers = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState('')

  useEffect(() => {
    loadUsers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search])

  const loadUsers = async () => {
    try {
      setLoading(true)
      const params = { page, limit: 10 }
      if (search.trim()) params.search = search.trim()

      const response = await adminAPI.getUsers(params)
      const data = response.data || {}

      setUsers(data.users || [])
      setTotalPages(data.pagination?.totalPages || 1)
    } catch (error) {
      console.error('Failed to load users:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading && users.length === 0) {
    return <LoadingSpinner />
  }

  return (
    <div className="max-w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 uppercase">Customers</h1>
          <p className="text-gray-600 mt-1 text-xs sm:text-sm">View all registered customers.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search by email"
            className="input-field w-full sm:w-64 text-sm sm:text-base"
          />
        </div>
      </div>

      {users.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-8 sm:p-12 text-center">
          <p className="text-gray-500 text-base sm:text-lg">No users found</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 md:px-6 py-3 md:py-4 text-left text-sm font-semibold text-gray-900">ID</th>
                  <th className="px-4 md:px-6 py-3 md:py-4 text-left text-sm font-semibold text-gray-900">Email</th>
                  <th className="px-4 md:px-6 py-3 md:py-4 text-left text-sm font-semibold text-gray-900">Role</th>
                  <th className="px-4 md:px-6 py-3 md:py-4 text-left text-sm font-semibold text-gray-900">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 md:px-6 py-3 md:py-4 text-sm font-semibold text-gray-900">#{user.id}</td>
                    <td className="px-4 md:px-6 py-3 md:py-4 text-sm text-gray-700 break-all">{user.email}</td>
                    <td className="px-4 md:px-6 py-3 md:py-4 text-sm text-gray-700">{user.role || 'user'}</td>
                    <td className="px-4 md:px-6 py-3 md:py-4 text-sm text-gray-600">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row justify-center items-center gap-3 p-4 md:p-6 border-t bg-gray-50">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-5 py-2 border rounded-lg disabled:opacity-50 hover:bg-white transition-colors text-sm sm:text-base w-full sm:w-auto"
              >
                Previous
              </button>
              <span className="px-5 py-2 text-sm sm:text-base text-gray-700">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-5 py-2 border rounded-lg disabled:opacity-50 hover:bg-white transition-colors text-sm sm:text-base w-full sm:w-auto"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default AdminUsers

