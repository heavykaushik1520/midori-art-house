import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Layers } from 'lucide-react'
import { categoryAPI } from '../../utils/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

const CategoriesIndexPage = () => {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const res = await categoryAPI.getCategories()
        setCategories(res.data || [])
      } catch (e) {
        toast.error('Could not load categories')
        setCategories([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen pt-24 sm:pt-28">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div className="section-padding bg-gray-50 min-h-screen pt-24 sm:pt-28">
      <div className="container-custom">
        <div className="mb-10 sm:mb-12 text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary-100 text-primary-700 mb-4">
            <Layers size={28} strokeWidth={1.75} />
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-900 uppercase mb-3">
            Shop by category
          </h1>
          <p className="text-gray-600 text-sm sm:text-base">
            Browse our curated collections. Each category opens its own product gallery.
          </p>
        </div>

        {categories.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-10 sm:p-14 text-center text-gray-500">
            No categories are available yet. Please check back soon.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="card group p-6 sm:p-8 flex flex-col items-start gap-4 hover:border-primary-200 border border-transparent"
              >
                <h2 className="text-xl font-bold text-primary-900 uppercase group-hover:text-primary-700 transition-colors">
                  {cat.name}
                </h2>
                <p className="text-sm text-gray-500 line-clamp-1">/{cat.slug}</p>
                <span className="mt-auto inline-flex items-center gap-2 text-primary-600 font-semibold text-sm group-hover:gap-3 transition-all">
                  View products
                  <ArrowRight size={18} />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default CategoriesIndexPage
