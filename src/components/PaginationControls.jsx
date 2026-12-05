import { useId, useState } from 'react'
import { IoChevronBack, IoChevronForward } from 'react-icons/io5'

const pageSizes = [10, 25, 50, 100]

const PaginationControls = ({
  label,
  page,
  pageCount,
  pageSize,
  onPageChange,
  onPageSizeChange,
  disabled = false,
}) => {
  const inputId = useId()
  const [jumpPage, setJumpPage] = useState('')
  const [pageJumpError, setPageJumpError] = useState('')
  const safePageCount = Math.max(1, pageCount)

  const handleJumpToPage = (event) => {
    event.preventDefault()
    const targetPage = Number(jumpPage)

    if (!Number.isInteger(targetPage) || targetPage < 1 || targetPage > safePageCount) {
      setPageJumpError(`Enter a page from 1 to ${safePageCount}.`)
      return
    }

    setPageJumpError('')
    onPageChange(targetPage)
    setJumpPage('')
  }

  return (
    <nav aria-label={`${label} pagination`} className='flex w-full flex-wrap items-center justify-end gap-2'>
      <button
        type='button'
        onClick={() => onPageChange(page - 1)}
        className='inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
        disabled={disabled || page <= 1}
      >
        <IoChevronBack aria-hidden='true' />
        Previous
      </button>
      <span aria-current='page' aria-live='polite' className='grid h-10 min-w-10 place-items-center rounded-lg bg-emerald-700 px-3 text-sm font-semibold text-white'>
        {page}
        <span className='sr-only'> of {safePageCount} pages</span>
      </span>
      <button
        type='button'
        onClick={() => onPageChange(page + 1)}
        className='inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
        disabled={disabled || page >= safePageCount}
      >
        Next
        <IoChevronForward aria-hidden='true' />
      </button>
      <label className='sr-only' htmlFor={`${inputId}-page-size`}>{label} per page</label>
      <select
        id={`${inputId}-page-size`}
        aria-label={`${label} per page`}
        value={pageSize}
        disabled={disabled}
        onChange={(event) => onPageSizeChange(Number(event.target.value))}
        className='min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
      >
        {pageSizes.map(size => (
          <option key={size} value={size}>{size}/page</option>
        ))}
      </select>
      <form onSubmit={handleJumpToPage} className='flex items-center gap-2'>
        <label className='sr-only' htmlFor={`${inputId}-page-number`}>Go to {label.toLowerCase()} page</label>
        <input
          id={`${inputId}-page-number`}
          type='number'
          min='1'
          max={safePageCount}
          value={jumpPage}
          onChange={(event) => {
            setJumpPage(event.target.value)
            setPageJumpError('')
          }}
          placeholder='Page'
          className='h-10 w-20 rounded-lg border border-slate-300 bg-white px-2 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
        />
        <button
          type='submit'
          disabled={disabled || !jumpPage}
          className='min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
        >
          Go
        </button>
      </form>
      {pageJumpError && <p role='alert' className='basis-full text-right text-xs text-red-700 dark:text-red-300'>{pageJumpError}</p>}
    </nav>
  )
}

export default PaginationControls
