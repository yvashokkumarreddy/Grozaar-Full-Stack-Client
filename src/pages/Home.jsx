import { useEffect, useState } from 'react'
import banner from '../assets/banner.jpg'
import bannerMobile from '../assets/banner-mobile.jpg'
import { useSelector } from 'react-redux'
import { valideURLConvert } from '../utils/valideURLConvert'
import { useNavigate } from 'react-router-dom'
import CategoryWiseProductDisplay from '../components/CategoryWiseProductDisplay'
import Axios from '../utils/Axios'
import SummaryApi from '../common/SummaryApi'
import AxiosToastError from '../utils/AxiosToastError'

const Home = () => {
  const loadingCategory = useSelector(state => state.product.loadingCategory)
  const categoryData = useSelector(state => state.product.allCategory)
  const subCategoryData = useSelector(state => state.product.allSubCategory)
  const navigate = useNavigate()
  const [productData, setProductData] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoadingProducts(true)
        const response = await Axios({
          ...SummaryApi.getProduct,
          data: { page: 1, limit: 100 }
        })

        if (response.data.success) {
          setProductData(response.data.data)
        }
      } catch (error) {
        AxiosToastError(error)
      } finally {
        setLoadingProducts(false)
      }
    }

    fetchProducts()
  }, [])

  const handleRedirectProductListpage = (categoryId, cat) => {
    const subcategory = subCategoryData
      .flat()
      .find(sub => String(sub.categoryId) === String(categoryId))

    if (categoryId == null || subcategory?.subCategoryId == null) return

    const url = `/${valideURLConvert(cat)}-${categoryId}/${valideURLConvert(subcategory.name)}-${subcategory.subCategoryId}`
    navigate(url)
  }

  return (
    <div className='min-h-screen bg-slate-50 pb-8'>
      <section className='w-full max-w-none px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8' aria-label='Featured offers'>
        <div className='overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 sm:rounded-3xl'>
          <picture>
            <source media='(max-width: 767px)' srcSet={bannerMobile} />
            <img
              src={banner}
              className='block h-auto w-full'
              alt='Grozaar featured grocery offers'
            />
          </picture>
        </div>
      </section>

      <section className='w-full max-w-none mt-6 px-4 sm:px-6 lg:px-8' aria-labelledby='categories-heading'>
        <div className='mb-4 flex items-end justify-between gap-4 sm:mb-5'>
          <div>
            <p className='text-xs font-semibold uppercase tracking-[0.18em] text-green-700'>Aisles made easy</p>
            <h1 id='categories-heading' className='mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl'>
              Shop by category
            </h1>
            <p className='mt-1 hidden text-sm text-slate-500 sm:block'>Everyday essentials, all in one place.</p>
          </div>
          <span className='pb-1 text-xs font-medium text-slate-500 sm:text-sm'>
            {loadingCategory ? 'Loading categories' : `${categoryData.length} categories`}
          </span>
        </div>

        <div className='grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10'>
          {loadingCategory ? (
            new Array(12).fill(null).map((_, index) => (
              <div key={`loading-category-${index}`} className='aspect-square animate-pulse rounded-2xl border border-slate-200 bg-slate-100 shadow-sm' />
            ))
          ) : (
            categoryData.map(cat => (
              <button
                type='button'
                key={`${cat.categoryId}-display-category`}
                aria-label={cat.name}
                onClick={() => handleRedirectProductListpage(cat.categoryId, cat.name)}
                className='group block aspect-square min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-green-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2'
              >
                <span className='flex h-full w-full items-center justify-center overflow-hidden bg-white'>
                  <img
                    src={cat.image}
                    alt=''
                    loading='lazy'
                    className='h-full w-full object-contain transition-transform duration-300 group-hover:scale-105'
                  />
                </span>
              </button>
            ))
          )}
        </div>
      </section>

      <section className='w-full max-w-none mt-8 space-y-4 px-4 sm:space-y-5 sm:px-6 lg:px-8' aria-label='Popular products by category'>
        {loadingProducts && <p role='status' className='sr-only'>Loading popular products</p>}
        {(loadingProducts
          ? categoryData.slice(0, 4)
          : categoryData.filter(category =>
            productData.some(product => String(product.categoryId) === String(category.categoryId))
          )
        ).map(category => (
          <CategoryWiseProductDisplay
            key={`${category.categoryId}-category-products`}
            categoryId={category.categoryId}
            name={category.name}
            products={loadingProducts ? [] : productData.filter(product => String(product.categoryId) === String(category.categoryId))}
            loading={loadingProducts}
          />
        ))}
      </section>
    </div>
  )
}

export default Home