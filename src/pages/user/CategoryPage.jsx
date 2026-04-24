import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import ProductCard from '../../components/products/ProductCard'
import ProductCardSkeleton, { SKELETON_COUNT } from '../../components/products/ProductCardSkeleton'
import { categoryAPI } from '../../utils/api'
import toast from 'react-hot-toast'

const CategoryPage = () => {
  const { slug } = useParams()
  const [category, setCategory] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadCategory = async () => {
      try {
        setLoading(true)
        const response = await categoryAPI.getCategoryBySlug(slug)
        setCategory(response.data)
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load category')
        setCategory(null)
      } finally {
        setLoading(false)
      }
    }

    loadCategory()
  }, [slug])

  return (
    <div className="section-padding bg-gray-50 min-h-screen pt-24 sm:pt-28">
      <div className="container-custom">
        <div
          className="mb-6 sm:mb-8"
          aria-busy={loading}
          aria-live="polite"
        >
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-900 uppercase">
            {loading ? (
              <>
                <span className="sr-only">Loading category</span>
                <span
                  className="block h-8 max-w-[min(18rem,85vw)] rounded-lg bg-stone-200/90 animate-pulse motion-reduce:animate-none sm:h-9 md:h-11 md:max-w-[22rem]"
                  aria-hidden
                />
              </>
            ) : (
              category?.name || 'Category'
            )}
          </h1>
          {loading ? (
            <p className="mt-2 h-4 max-w-[12rem] rounded-md bg-stone-200/70 animate-pulse motion-reduce:animate-none sm:mt-3" aria-hidden />
          ) : null}
        </div>

        {loading ? (
          <ul
            className="m-0 grid list-none grid-cols-2 gap-4 p-0 sm:gap-6 md:grid-cols-3 lg:grid-cols-4"
            aria-label="Loading products"
          >
            {Array.from({ length: SKELETON_COUNT }, (_, index) => (
              <li key={index} className="min-w-0">
                <ProductCardSkeleton index={index} />
              </li>
            ))}
          </ul>
        ) : category?.products?.length ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {category.products.map((product, index) => (
              <ProductCard
                key={product.id}
                item={product}
                path="/"
                linkTo={`/category/${slug}/product/${encodeURIComponent(product.slug || String(product.id))}`}
                index={index}
              />
            ))}
          </div>
        ) : (
          <div className="text-gray-500">No products found in this category.</div>
        )}
      </div>
    </div>
  )
}

export default CategoryPage
