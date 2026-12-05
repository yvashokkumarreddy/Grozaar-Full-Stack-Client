import { DisplayPriceInRupees } from '../utils/DisplayPriceInRupees'
import { Link } from 'react-router-dom'
import { pricewithDiscount } from '../utils/PriceWithDiscount'
import AddToCartButton from './AddToCartButton'

const CardProduct = ({ data, layout = 'carousel' }) => {
  const url = `/product/${data.productId}`
  const isGrid = layout === 'grid'

  return (
    <article className={`group flex h-full min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${isGrid ? 'w-full' : 'w-40 shrink-0 snap-start sm:w-48'}`}>
      <Link to={url} className='block'>
        <div className={`flex items-center justify-center overflow-hidden rounded-xl bg-slate-50 p-2 ${isGrid ? 'h-36 sm:h-40' : 'h-28 sm:h-32'}`}>
          <img
            src={data?.image?.[0] || '/placeholder.png'}
            alt={data?.name || 'Product image'}
            loading='lazy'
            className='h-full w-full object-contain transition-transform duration-300 group-hover:scale-105'
          />
        </div>

        <div className='mt-3 flex min-h-6 flex-wrap items-center gap-1.5'>
          <span className='rounded-full bg-green-50 px-2 py-1 text-[10px] font-semibold text-green-700 sm:text-xs'>
            10 min
          </span>
          {Boolean(data.discount) && (
            <span className='rounded-full bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-700 sm:text-xs'>
              {data.discount}% off
            </span>
          )}
        </div>

        <h3 className='mt-2 line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-slate-800 group-hover:text-green-700'>
          {data.name}
        </h3>
        <p className='mt-1 text-xs text-slate-500'>
          M.R.P. <span className='text-slate-400 line-through'>{DisplayPriceInRupees(pricewithDiscount(data.price))}</span>
        </p>
      </Link>

      <div className='mt-auto flex items-center justify-between gap-2 pt-3'>
        <span className='text-sm font-bold text-slate-900'>
          {DisplayPriceInRupees(pricewithDiscount(data.price, data.discount))}
        </span>
        {data.stock === 0 ? (
          <span className='text-xs font-medium text-red-500'>Out of stock</span>
        ) : (
          <AddToCartButton data={data} />
        )}
      </div>
    </article>
  )
}

export default CardProduct
