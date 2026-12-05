import { useRef } from 'react'
import { Link } from 'react-router-dom'
import CardLoading from './CardLoading'
import CardProduct from './CardProduct'
import { FaAngleLeft, FaAngleRight, FaArrowRight } from 'react-icons/fa6'
import { useSelector } from 'react-redux'
import { valideURLConvert } from '../utils/valideURLConvert'

const CategoryWiseProductDisplay = ({ categoryId, name, products = [], loading }) => {
    const containerRef = useRef(null)
    const subCategoryData = useSelector(state => state.product.allSubCategory)
    const loadingCardNumber = new Array(6).fill(null)

    const scrollProducts = (direction) => {
        containerRef.current?.scrollBy({ left: direction * 240, behavior: 'smooth' })
    }

    const subcategory = subCategoryData
        .flat()
        .find(sub => String(sub.categoryId) === String(categoryId))
    const redirectURL = categoryId != null && subcategory?.subCategoryId != null
        ? `/${valideURLConvert(name)}-${categoryId}/${valideURLConvert(subcategory.name)}-${subcategory.subCategoryId}`
        : null

    return (
        <section className='overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm'>
            <header className='flex items-center justify-between gap-4 px-4 pt-4 sm:px-6 sm:pt-5'>
                <div>
                    <p className='text-xs font-semibold uppercase tracking-[0.16em] text-green-700'>Aisle favourites</p>
                    <h2 className='mt-1 text-lg font-bold tracking-tight text-slate-900 sm:text-xl'>{name}</h2>
                </div>
                {redirectURL && (
                    <Link
                        to={redirectURL}
                        className='inline-flex shrink-0 items-center gap-2 rounded-full bg-green-50 px-3 py-2 text-xs font-semibold text-green-800 transition hover:bg-green-100 sm:px-4 sm:text-sm'
                    >
                        Shop all
                        <FaArrowRight aria-hidden='true' />
                    </Link>
                )}
            </header>

            <div className='relative mt-3 pb-4'>
                <div
                    className='scrollbar-none flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-4 pb-2 sm:gap-4 sm:px-6'
                    ref={containerRef}
                >
                    {loading && loadingCardNumber.map((_, index) => (
                        <CardLoading key={`category-product-loading-${index}`} />
                    ))}

                    {products.map((product, index) => (
                        <CardProduct
                            data={product}
                            key={`${product.productId}-category-product-${index}`}
                        />
                    ))}
                </div>

                {products.length > 3 && (
                    <div className='pointer-events-none absolute inset-y-0 left-0 right-0 hidden items-center justify-between px-2 lg:flex'>
                        <button
                            type='button'
                            aria-label={`Scroll ${name} products left`}
                            onClick={() => scrollProducts(-1)}
                            className='pointer-events-auto grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition hover:bg-green-50 hover:text-green-700'
                        >
                            <FaAngleLeft aria-hidden='true' />
                        </button>
                        <button
                            type='button'
                            aria-label={`Scroll ${name} products right`}
                            onClick={() => scrollProducts(1)}
                            className='pointer-events-auto grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition hover:bg-green-50 hover:text-green-700'
                        >
                            <FaAngleRight aria-hidden='true' />
                        </button>
                    </div>
                )}
            </div>
        </section>
    )
}

export default CategoryWiseProductDisplay
