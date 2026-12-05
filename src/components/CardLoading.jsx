// import React from 'react'

const CardLoading = ({ layout = 'carousel' }) => {
  const isGrid = layout === 'grid'

  return (
    <div aria-hidden='true' className={`min-w-0 animate-pulse rounded-2xl border border-slate-200 bg-white p-3 shadow-sm ${isGrid ? 'w-full' : 'w-40 shrink-0 snap-start sm:w-48'}`}>
      <div className={`rounded-xl bg-slate-100 dark:bg-slate-800 ${isGrid ? 'h-36 sm:h-40' : 'h-28 sm:h-32'}`} />
      <div className='mt-3 h-6 w-16 rounded-full bg-slate-100' />
      <div className='mt-2 h-4 rounded bg-slate-100' />
      <div className='mt-1 h-4 w-3/4 rounded bg-slate-100' />
      <div className='mt-4 flex items-center justify-between gap-3'>
        <div className='h-5 w-16 rounded bg-slate-100' />
        <div className='h-8 w-14 rounded bg-slate-100' />
      </div>
    </div>
  )
}

export default CardLoading
