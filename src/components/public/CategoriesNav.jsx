import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { categoryAPI } from '../../utils/api'

const CategoriesNav = () => {
  const [categories, setCategories] = useState([])

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await categoryAPI.getCategories()
        setCategories(response.data || [])
      } catch (error) {
        setCategories([])
      }
    }

    loadCategories()
  }, [])

  if (!categories.length) return null

  return (
    <div className="bg-white border-y border-gray-200">
      <div className="container-custom">
        <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto py-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/category/${category.slug}`}
              className="shrink-0 px-4 py-2 rounded-full border border-gray-200 hover:border-primary-600 hover:text-primary-700 text-sm font-medium transition-colors"
            >
              {category.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

export default CategoriesNav
