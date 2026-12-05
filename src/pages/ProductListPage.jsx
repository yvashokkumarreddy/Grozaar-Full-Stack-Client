import { useCallback, useEffect, useState } from 'react'
import Axios from '../utils/Axios'
import SummaryApi from '../common/SummaryApi'
import { Link, useParams } from 'react-router-dom'
import AxiosToastError from '../utils/AxiosToastError'
import CardLoading from '../components/CardLoading'
import CardProduct from '../components/CardProduct'
import { useSelector } from 'react-redux'
import { valideURLConvert } from '../utils/valideURLConvert'

const ProductListPage = () => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const page = 1
  const params = useParams()
  const allSubCategory = useSelector(state => state.product.allSubCategory)
  const loadingSubCategory = useSelector(state => state.product.loadingSubCategory)
  const categoryId = params.category.split('-').slice(-1)[0]
  const subCategoryId = params.subCategory.split('-').slice(-1)[0]
  const subCategoryName = params.subCategory.split('-').slice(0, -1).join(' ')
  const displaySubCategories = allSubCategory
    .flat()
    .filter(subCategory => String(subCategory.categoryId) === String(categoryId))

  const fetchProductData = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const response = await Axios({
        ...SummaryApi.getProductByCategoryAndSubCategory,
        data: {
          categoryId,
          subCategoryId,
          page,
          limit: 8,
        },
      })

      const { data: responseData } = response
      if (responseData.success) {
        setData(Number(responseData.page) === 1 ? responseData.data : previous => [...previous, ...responseData.data])
      }
    } catch (error) {
      setError('Could not load products. Please try again.')
      AxiosToastError(error)
    } finally {
      setLoading(false)
    }
  }, [categoryId, subCategoryId])

  useEffect(() => {
    fetchProductData()
  }, [fetchProductData])

  return (
    <section className='w-full'>
      <div className='mx-auto grid w-full max-w-[1800px] grid-cols-1 gap-4 px-3 py-4 sm:px-5 lg:grid-cols-[14.5rem,minmax(0,1fr)] lg:gap-5 lg:px-6'>
        <aside className='min-w-0 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto lg:rounded-2xl lg:border lg:border-slate-200 lg:bg-white lg:p-2 lg:shadow-sm'>
          <nav aria-label='Browse subcategories' className='scrollbar-none flex snap-x gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0'>
            {loadingSubCategory && (
              <div role='status' aria-label='Loading subcategories' className='flex gap-2 lg:flex-col'>
                {Array.from({ length: 6 }, (_, index) => (
                  <div key={`sub-category-skeleton-${index}`} aria-hidden='true' className='h-12 w-36 shrink-0 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-700 lg:w-full' />
                ))}
              </div>
            )}
            {!loadingSubCategory && displaySubCategories.map(subCategory => {
              const isActive = subCategoryId === String(subCategory.subCategoryId)
              const link = `/${valideURLConvert(subCategory.category?.[0]?.name)}-${subCategory.categoryId}/${valideURLConvert(subCategory.name)}-${subCategory.subCategoryId}`

              return (
                <Link
                  to={link}
                  key={subCategory.subCategoryId}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex h-14 min-w-36 shrink-0 snap-start items-center gap-2 rounded-xl border px-2.5 transition-colors lg:w-full lg:min-w-0 ${
                    isActive
                      ? 'border-green-200 bg-green-50 text-green-800'
                      : 'border-slate-100 bg-white text-slate-700 hover:border-green-100 hover:bg-green-50'
                  }`}
                >
                  <span className='grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-white dark:bg-slate-800'>
                    <img src={subCategory.image} alt='' className='h-full w-full object-contain' />
                  </span>
                  <span className='line-clamp-2 text-left text-xs font-medium leading-4 sm:text-sm'>
                    {subCategory.name}
                  </span>
                </Link>
              )
            })}
          </nav>
        </aside>

        <div className='min-w-0'>
          <header className='rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:px-5'>
            <h1 className='text-lg font-semibold capitalize text-slate-900 sm:text-xl'>{subCategoryName}</h1>
          </header>

          <div className='py-4' aria-busy={loading}>
            {loading ? (
              <div role='status' aria-label='Loading products' className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-[repeat(auto-fill,minmax(200px,240px))] lg:gap-4'>
                {Array.from({ length: 8 }, (_, index) => (
                  <CardLoading key={`product-skeleton-${index}`} layout='grid' />
                ))}
              </div>
            ) : error ? (
              <div role='alert' className='rounded-xl border border-red-200 bg-red-50 px-4 py-8 text-center text-sm text-red-800'>
                <p>{error}</p>
                <button type='button' onClick={fetchProductData} className='mt-3 font-semibold underline underline-offset-2'>
                  Retry
                </button>
              </div>
            ) : data.length ? (
              <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-[repeat(auto-fill,minmax(200px,240px))] lg:gap-4'>
                {data.map(product => (
                  <CardProduct data={product} key={product.productId} layout='grid' />
                ))}
              </div>
            ) : (
              <div className='rounded-xl border border-slate-200 bg-white px-5 py-12 text-center'>
                <h2 className='font-semibold text-slate-900'>No products found</h2>
                <p className='mt-1 text-sm text-slate-600'>Try another subcategory.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default ProductListPage
