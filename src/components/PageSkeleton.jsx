const blockClass = 'animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700'

const Block = ({ className }) => (
  <div aria-hidden='true' className={`${blockClass} ${className}`} />
)

const ProductCards = ({ count = 8, gridClassName = 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' }) => (
  <div className={`grid gap-4 ${gridClassName}`}>
    {Array.from({ length: count }, (_, index) => (
      <div key={`product-skeleton-${index}`} aria-hidden='true' className='rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900'>
        <Block className='h-36 rounded-xl dark:bg-slate-800 sm:h-40' />
        <Block className='mt-3 h-4 w-16 rounded-full' />
        <Block className='mt-3 h-4 w-full' />
        <Block className='mt-2 h-4 w-3/4' />
        <div className='mt-5 flex items-center justify-between'>
          <Block className='h-5 w-16' />
          <Block className='h-9 w-16' />
        </div>
      </div>
    ))}
  </div>
)

const TableRows = ({ count = 6 }) => (
  <div className='overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700'>
    <div aria-hidden='true' className='grid grid-cols-4 gap-4 bg-slate-100 p-4 dark:bg-slate-800'>
      {Array.from({ length: 4 }, (_, index) => <Block key={`table-heading-${index}`} className='h-4 w-3/4' />)}
    </div>
    {Array.from({ length: count }, (_, index) => (
      <div key={`table-row-${index}`} aria-hidden='true' className='grid grid-cols-4 gap-4 border-t border-slate-100 p-4 dark:border-slate-800'>
        {Array.from({ length: 4 }, (_, cellIndex) => <Block key={`table-cell-${index}-${cellIndex}`} className='h-4 w-full' />)}
      </div>
    ))}
  </div>
)

const PageSkeleton = ({ variant = 'page', label = 'Loading page' }) => {
  let content

  if (variant === 'product-list') {
    content = (
      <div className='grid gap-4 lg:grid-cols-[14.5rem,minmax(0,1fr)]'>
        <div aria-hidden='true' className='flex gap-2 overflow-hidden lg:flex-col'>
          {Array.from({ length: 6 }, (_, index) => <Block key={`category-${index}`} className='h-12 w-36 shrink-0 lg:w-full' />)}
        </div>
        <div>
          <Block className='h-14 w-full' />
          <div className='mt-4'>
            <ProductCards gridClassName='grid-cols-2 sm:grid-cols-3 lg:grid-cols-[repeat(auto-fill,minmax(200px,240px))]' />
          </div>
        </div>
      </div>
    )
  } else if (variant.startsWith('dashboard')) {
    const dashboardVariant = variant.replace('dashboard-', '')
    let dashboardContent

    if (dashboardVariant === 'table') {
      dashboardContent = <TableRows />
    } else if (dashboardVariant === 'catalog') {
      dashboardContent = <ProductCards count={6} gridClassName='grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5' />
    } else if (dashboardVariant === 'address') {
      dashboardContent = (
        <div className='mt-6 grid gap-4 sm:grid-cols-2'>
          {Array.from({ length: 4 }, (_, index) => (
            <div key={`address-card-${index}`} aria-hidden='true' className='rounded-xl border border-slate-200 p-4 dark:border-slate-700'>
              <Block className='h-5 w-1/3' />
              <Block className='mt-4 h-4 w-full' />
              <Block className='mt-2 h-4 w-4/5' />
              <Block className='mt-2 h-4 w-2/3' />
            </div>
          ))}
        </div>
      )
    } else {
      dashboardContent = (
        <div className='mt-6 grid gap-5 sm:grid-cols-2'>
          {Array.from({ length: 6 }, (_, index) => (
            <div key={`dashboard-field-${index}`}>
              <Block className='mb-2 h-4 w-1/3' />
              <Block className='h-11 w-full' />
            </div>
          ))}
          <Block className='h-11 w-36' />
        </div>
      )
    }

    content = (
      <div className='grid gap-4 lg:grid-cols-[17rem,minmax(0,1fr)]'>
        <div aria-hidden='true' className='hidden space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900 lg:block'>
          <Block className='mb-5 h-5 w-2/3' />
          {Array.from({ length: 6 }, (_, index) => <Block key={`dashboard-link-${index}`} className='h-12 w-full' />)}
        </div>
        <div className='min-h-[65vh] rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900 sm:p-6'>
          <Block className='h-8 w-1/3' />
          <Block className='mt-3 h-4 w-2/3' />
          {dashboardContent}
        </div>
      </div>
    )
  } else if (variant === 'table') {
    content = (
      <>
        <div className='mb-5 flex items-center justify-between'>
          <Block className='h-8 w-48' />
          <Block className='h-10 w-32' />
        </div>
        <TableRows />
      </>
    )
  } else if (variant === 'address-cards') {
    content = (
      <div className='grid gap-4 sm:grid-cols-2'>
        {Array.from({ length: 4 }, (_, index) => (
          <div key={`address-card-${index}`} aria-hidden='true' className='rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900'>
            <Block className='h-5 w-1/3' />
            <Block className='mt-4 h-4 w-full' />
            <Block className='mt-2 h-4 w-4/5' />
            <Block className='mt-2 h-4 w-2/3' />
          </div>
        ))}
      </div>
    )
  } else if (variant === 'order-list') {
    content = (
      <>
        <div className='hidden md:block'>
          <TableRows />
        </div>
        <div className='grid gap-4 md:hidden'>
          {Array.from({ length: 3 }, (_, index) => (
            <div key={`order-card-${index}`} aria-hidden='true' className='rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900'>
              <Block className='h-5 w-2/5' />
              <Block className='mt-4 h-4 w-full' />
              <Block className='mt-2 h-4 w-4/5' />
              <div className='mt-4 flex justify-between'>
                <Block className='h-5 w-20' />
                <Block className='h-5 w-24' />
              </div>
            </div>
          ))}
        </div>
      </>
    )
  } else if (variant === 'catalog') {
    content = (
      <>
        <div className='mb-5 flex items-center justify-between'>
          <Block className='h-8 w-48' />
          <Block className='h-10 w-36' />
        </div>
        <ProductCards count={6} gridClassName='grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5' />
      </>
    )
  } else if (variant === 'details') {
    content = (
      <>
        <Block className='mb-5 h-8 w-2/5' />
        <div className='grid gap-4 lg:grid-cols-2'>
          <Block className='h-72 w-full rounded-2xl' />
          <div className='space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900'>
            <Block className='h-5 w-24' />
            <Block className='h-8 w-4/5' />
            <Block className='h-4 w-2/3' />
            <Block className='h-16 w-full' />
            <Block className='h-11 w-36' />
          </div>
        </div>
      </>
    )
  } else if (variant === 'form') {
    content = (
      <div className='mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900 sm:p-8'>
        <Block className='h-8 w-2/5' />
        <div className='mt-6 grid gap-5 sm:grid-cols-2'>
          {Array.from({ length: 6 }, (_, index) => (
            <div key={`form-field-${index}`}>
              <Block className='mb-2 h-4 w-1/3' />
              <Block className='h-11 w-full' />
            </div>
          ))}
        </div>
        <Block className='mt-6 h-11 w-36' />
      </div>
    )
  } else if (variant === 'home') {
    content = (
      <>
        <Block className='h-40 w-full rounded-2xl sm:h-56 lg:h-72' />
        <Block className='mb-5 mt-8 h-8 w-48' />
        <div className='grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8'>
          {Array.from({ length: 12 }, (_, index) => <Block key={`home-category-${index}`} className='aspect-square rounded-2xl' />)}
        </div>
        <div className='mt-8'>
          <ProductCards count={6} gridClassName='grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6' />
        </div>
      </>
    )
  } else if (variant === 'products') {
    content = (
      <>
        <Block className='mb-4 h-8 w-48' />
        <ProductCards count={10} gridClassName='grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6' />
      </>
    )
  } else {
    content = (
      <div aria-hidden='true' className='mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900 sm:p-8'>
        <Block className='h-8 w-2/5' />
        <Block className='mt-4 h-4 w-3/5' />
        <Block className='mt-8 h-40 w-full' />
        <Block className='mt-6 h-11 w-36' />
      </div>
    )
  }

  const isInlineVariant = variant === 'address-cards' || variant === 'order-list'

  return (
    <section role='status' aria-label={label} aria-busy='true' className={`mx-auto w-full max-w-[1800px] px-3 sm:px-5 lg:px-6 ${isInlineVariant ? 'py-1' : 'min-h-[65vh] py-5'}`}>
      <span className='sr-only'>{label}</span>
      <div aria-hidden='true' className='animate-pulse'>{content}</div>
    </section>
  )
}

export default PageSkeleton
