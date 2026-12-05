import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { FiAlertCircle, FiCheckCircle, FiFileText, FiUploadCloud, FiXCircle } from 'react-icons/fi'
import { IoClose } from 'react-icons/io5'
import toast from 'react-hot-toast'
import Axios from '../utils/Axios'
import SummaryApi from '../common/SummaryApi'
import isAdmin from '../utils/isAdmin'
import DownloadTemplateButton from './DataImport'
import {
  buildProductImportRequest,
  canImportValidatedFile,
  getProductImportErrorMessage,
  PRODUCT_IMPORT_MAX_FILE_SIZE,
  validateProductImportResponse,
  validateProductImportValidationResponse,
} from '../utils/productImport'

const formatFileSize = (size) => {
  if (size < 1024 * 1024) {
    return `${Math.max(1, Math.round(size / 1024))} KB`
  }
  return `${(size / (1024 * 1024)).toFixed(2)} MB`
}

const ResultSummary = ({ report, mode }) => {
  const isValidation = mode === 'validation'
  const [activeStatus, setActiveStatus] = useState(isValidation ? 'valid' : report.failedCount > 0 ? 'failed' : 'created')
  const hasFailures = report.failedCount > 0
  const isPartialSuccess = !isValidation && report.outcome === 'partial-success'
  const isTotalFailure = !isValidation && report.outcome === 'failed'
  const groups = isValidation
    ? [
        { status: 'valid', title: 'Valid', count: report.validCount, rows: report.valid },
        { status: 'skipped', title: 'Skipped', count: report.skippedCount, rows: report.skipped },
        { status: 'failed', title: 'Failed', count: report.failedCount, rows: report.failed },
      ]
    : [
        { status: 'created', title: 'Created', count: report.createdCount, rows: report.created },
        { status: 'skipped', title: 'Skipped', count: report.skippedCount, rows: report.skipped },
        { status: 'failed', title: 'Failed', count: report.failedCount, rows: report.failed },
      ]
  const activeGroup = groups.find((group) => group.status === activeStatus) || groups[0]
  const activeRows = [...activeGroup.rows].sort(
    (first, second) => Number(first.rowNumber) - Number(second.rowNumber)
  )
  const toneStyles = {
    valid: {
      card: 'border-emerald-100 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950',
      label: 'text-emerald-800',
      count: 'text-emerald-700',
      dot: 'bg-emerald-500',
      active: 'border-emerald-600 bg-emerald-600 text-white',
    },
    created: {
      card: 'border-emerald-100 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950',
      label: 'text-emerald-800',
      count: 'text-emerald-700',
      dot: 'bg-emerald-500',
      active: 'border-emerald-600 bg-emerald-600 text-white',
    },
    skipped: {
      card: 'border-amber-100 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950',
      label: 'text-amber-800',
      count: 'text-amber-700',
      dot: 'bg-amber-500',
      active: 'border-amber-500 bg-amber-500 text-white',
    },
    failed: {
      card: 'border-red-100 bg-red-50/70 dark:border-red-800 dark:bg-red-950',
      label: 'text-red-800',
      count: 'text-red-700',
      dot: 'bg-red-500',
      active: 'border-red-600 bg-red-600 text-white',
    },
  }
  const headingTone = isTotalFailure
    ? 'border-red-200 bg-red-50'
    : hasFailures
      ? 'border-amber-200 bg-amber-50'
      : 'border-emerald-200 bg-emerald-50'
  const HeadingIcon = isTotalFailure ? FiXCircle : hasFailures ? FiAlertCircle : FiCheckCircle
  const statusStyles = {
    valid: 'bg-green-100 text-green-800',
    created: 'bg-green-100 text-green-800',
    skipped: 'bg-amber-100 text-amber-800',
    failed: 'bg-red-100 text-red-700',
  }

  return (
    <section
      className={`mt-5 overflow-hidden rounded-2xl border bg-white shadow-sm ${
        isTotalFailure
          ? 'border-red-200'
          : hasFailures ? 'border-amber-200' : 'border-emerald-200'
      }`}
      aria-live='polite'
      aria-labelledby={`${mode}-results-heading`}
    >
      <div className={`flex items-start gap-3 border-b px-4 py-4 sm:px-5 ${headingTone}`}>
        <span className='mt-0.5 shrink-0'>
          <HeadingIcon className={isTotalFailure ? 'text-red-600' : hasFailures ? 'text-amber-600' : 'text-emerald-600'} size={21} />
        </span>
        <div>
          <h4 id={`${mode}-results-heading`} className='font-semibold text-slate-900'>
            {isValidation
              ? hasFailures ? 'Validation found rows to fix' : 'Validation preview'
              : isPartialSuccess
                ? 'Partial import completed'
                : isTotalFailure
                  ? 'No products were created'
                  : 'Import complete'}
          </h4>
          <p className='mt-0.5 text-sm text-slate-600'>
            {isValidation ? 'Review the row statuses below before importing.' : 'Review the final results from the server.'}
          </p>
        </div>
      </div>

      <div className='grid grid-cols-1 gap-3 p-4 sm:grid-cols-3 sm:px-5'>
        {groups.map((group) => {
          const tone = toneStyles[group.status]
          const label = isValidation
            ? group.status === 'valid' ? 'Ready to import' : group.status === 'skipped' ? 'Will be skipped' : 'Needs correction'
            : group.title

          return (
            <div key={group.status} className={`flex items-center justify-between rounded-xl border px-4 py-3 ${tone.card}`}>
              <div>
                <p className={`text-xs font-semibold uppercase tracking-wide ${tone.label}`}>{label}</p>
                <p className='mt-1 text-xs text-slate-500'>Product rows</p>
              </div>
              <p className={`text-2xl font-bold tabular-nums ${tone.count}`}>{group.count}</p>
            </div>
          )
        })}
      </div>

      <div className='space-y-2 px-4 sm:px-5'>
        {/* {isValidation && report.skippedCount > 0 && (
          <p className='rounded-lg border-l-4 border-amber-400 bg-amber-50 px-3 py-2 text-sm text-amber-900'>
            Duplicate rows can remain in the workbook; they will be skipped during import.
          </p>
        )}
        {isValidation && report.failedCount > 0 && (
          <p className='rounded-lg border-l-4 border-red-400 bg-red-50 px-3 py-2 text-sm text-red-800'>
            Failed rows will not be imported. Valid rows can still proceed, and the final import will report any rows
            that could not be created.
          </p>
        )} */}
        {isValidation && report.validCount === 0 && (
          <p className='rounded-lg border-l-4 border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-700'>
            There are no valid rows to import, so Import is unavailable.
          </p>
        )}
        {!isValidation && hasFailures && (
          <p className='rounded-lg border-l-4 border-red-400 bg-red-50 px-3 py-2 text-sm text-red-800'>
            Correct the failed rows in your workbook and import it again. Rows already created may be skipped on retry.
          </p>
        )}
      </div>

      <div className='px-4 pt-4 sm:px-5' role='group' aria-label='Import result categories'>
        <div className='flex flex-wrap gap-2'>
          {groups.map((group) => {
            const tone = toneStyles[group.status]
            const isActive = activeStatus === group.status

            return (
              <button
                key={group.status}
                type='button'
                aria-pressed={isActive}
                onClick={() => setActiveStatus(group.status)}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? `${tone.active} shadow-sm`
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {!isActive && <span className={`h-2 w-2 rounded-full ${tone.dot}`} aria-hidden='true' />}
                {group.title}
                <span className={`rounded-full px-1.5 py-0.5 text-xs ${
                  isActive ? 'bg-white/20 text-current' : 'bg-slate-100 text-slate-600'
                }`}>
                  {group.count}
                </span>
              </button>
              
            )
          })}
        </div>
      </div>
          
      <section className='px-4 pb-4 pt-3 sm:px-5 sm:pb-5' aria-labelledby={`${mode}-${activeGroup.status}-heading`}>
        <div className='overflow-hidden rounded-xl border border-slate-200'>
          <div className='flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3'>
            <h5 id={`${mode}-${activeGroup.status}-heading`} className='text-sm font-semibold text-slate-800'>
              {activeGroup.title} rows
            </h5>
            <span className='text-xs text-slate-500'>
              {activeRows.length} {activeRows.length === 1 ? 'row' : 'rows'}
            </span>
          </div>
          <div
            className='max-h-96 overflow-auto overscroll-contain'
            role='region'
            aria-label={`Scrollable ${activeGroup.title.toLowerCase()} product rows`}
            tabIndex={0}
          >
            <table className='w-full min-w-[650px] divide-y divide-slate-200 text-left text-sm'>
              <caption className='sr-only'>{activeGroup.title} product import rows</caption>
              <thead className='sticky top-0 z-10 bg-white text-xs uppercase tracking-wide text-slate-500 shadow-sm'>
              <tr>
                <th scope='col' className='px-4 py-3 font-semibold'>Excel row</th>
                <th scope='col' className='px-4 py-3 font-semibold'>Status</th>
                <th scope='col' className='px-4 py-3 font-semibold'>Product</th>
                <th scope='col' className='px-4 py-3 font-semibold'>Reason / details</th>
              </tr>
            </thead>
              <tbody className='divide-y divide-slate-100'>
              {activeRows.length > 0 ? activeRows.map((item, index) => {
                const details = item.reason || item.message || (
                  activeGroup.status === 'created' && item.productId
                    ? `Product ID: ${item.productId}`
                    : activeGroup.status === 'valid'
                      ? 'Ready to import'
                      : activeGroup.status === 'skipped'
                        ? isValidation ? 'Duplicate; will be skipped' : 'Duplicate; skipped'
                        : activeGroup.status === 'failed'
                          ? 'Needs correction'
                          : 'Created successfully'
                )

                return (
                  <tr key={`${activeGroup.status}-${item.rowNumber}-${index}`} className='bg-white transition-colors hover:bg-slate-50/80 dark:bg-slate-900 dark:hover:bg-slate-800'>
                    <td className='whitespace-nowrap px-4 py-3'>
                      <span className='inline-flex min-w-9 justify-center rounded-md bg-slate-100 px-2 py-1 font-semibold tabular-nums text-slate-700'>
                        {item.rowNumber}
                      </span>
                    </td>
                    <td className='px-4 py-3'>
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[activeGroup.status]}`}>
                        {activeGroup.title}
                      </span>
                    </td>
                    <td className='px-4 py-3 text-slate-800'>
                      {item.name || item.productName || '—'}
                    </td>
                    <td className='max-w-xl whitespace-normal px-4 py-3 leading-5 text-slate-600'>{details}</td>
                  </tr>
                )
              }) : (
                <tr>
                  <td colSpan={4} className='px-4 py-10 text-center text-slate-500'>
                    No {activeGroup.title.toLowerCase()} rows to display.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        </div>
      </section>
    </section>
  )
}

const ProductImportPanel = ({ onClose }) => {
  const role = useSelector((state) => state.user.role)
  const [selectedFile, setSelectedFile] = useState(null)
  const [validatedFile, setValidatedFile] = useState(null)
  const [validationReport, setValidationReport] = useState(null)
  const [finalReport, setFinalReport] = useState(null)
  const [operation, setOperation] = useState(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [showImportConfirmation, setShowImportConfirmation] = useState(false)
  const fileInputRef = useRef(null)
  const activeRequestRef = useRef(false)
  const navigate = useNavigate()
  const hasAdminRole = isAdmin(role)
  const isBusy = operation !== null
  const hasReviewedReport = Boolean(validationReport || finalReport)
  const canImport = canImportValidatedFile(selectedFile, validatedFile, validationReport) && !finalReport

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) return
    if (!file.name.toLowerCase().endsWith('.xlsx')) {
      toast.error('Choose an .xlsx workbook.')
      return
    }
    if (file.size === 0) {
      toast.error('The selected workbook is empty.')
      return
    }
    if (file.size > PRODUCT_IMPORT_MAX_FILE_SIZE) {
      toast.error('The workbook exceeds the 5 MB upload limit.')
      return
    }

    setSelectedFile(file)
    setValidatedFile(null)
    setValidationReport(null)
    setFinalReport(null)
    setShowImportConfirmation(false)
  }

  const updateUploadProgress = (progressEvent) => {
    if (progressEvent.total) {
      const percentage = Math.round((progressEvent.loaded / progressEvent.total) * 100)
      setUploadProgress(Math.min(100, percentage))
    }
  }

  const applyValidationResponse = (response) => {
    const report = validateProductImportValidationResponse(response)
    setValidationReport(report)
    setValidatedFile(selectedFile)

    if (report.failedCount > 0) {
      toast.error(
        report.validCount > 0
          ? `Validation found ${report.failedCount} failed row(s). You can still import the valid rows.`
          : `Validation found ${report.failedCount} failed row(s) and no valid rows to import.`
      )
    } else if (report.validCount === 0) {
      toast.error('Validation found no valid rows to import.')
    } else {
      toast.success(`Validation complete: ${report.validCount} row(s) ready to import.`)
    }
  }

  const handleValidationError = (error) => {
    if (error?.response?.status === 207) {
      try {
        applyValidationResponse(error.response)
      } catch (reportError) {
        toast.error(getProductImportErrorMessage(reportError))
      }
      return
    }

    toast.error(getProductImportErrorMessage(error))
    if (error?.response?.status === 401) {
      navigate('/login')
    }
  }

  const handleValidate = async (event) => {
    event.preventDefault()
    if (!selectedFile || activeRequestRef.current) return

    activeRequestRef.current = true
    setOperation('validate')
    setUploadProgress(0)
    setValidatedFile(null)
    setValidationReport(null)
    setFinalReport(null)

    try {
      const response = await Axios(
        buildProductImportRequest(
          selectedFile,
          SummaryApi.productImportValidate,
          updateUploadProgress
        )
      )
      applyValidationResponse(response)
    } catch (error) {
      handleValidationError(error)
    } finally {
      activeRequestRef.current = false
      setOperation(null)
      setUploadProgress(0)
    }
  }

  const applyFinalImportResponse = (response) => {
    const report = validateProductImportResponse(response)
    setFinalReport(report)

    if (report.outcome === 'partial-success') {
      toast.success(
        `Partial import: ${report.createdCount} created, ${report.skippedCount} skipped, ${report.failedCount} failed. Review the failed rows.`
      )
    } else if (report.outcome === 'failed') {
      toast.error(`No products were created. ${report.failedCount} row(s) failed; review the final results.`)
    } else {
      toast.success(`Import complete: ${report.createdCount} created, ${report.skippedCount} skipped.`)
    }
  }

  const handleImportError = (error) => {
    if (error?.response?.status === 207) {
      try {
        applyFinalImportResponse(error.response)
      } catch (reportError) {
        toast.error(getProductImportErrorMessage(reportError))
      }
      return
    }

    toast.error(getProductImportErrorMessage(error))
    if (error?.response?.status === 401) {
      navigate('/login')
    }
  }

  const handleConfirmImport = async () => {
    if (!canImport || activeRequestRef.current) return

    activeRequestRef.current = true
    setShowImportConfirmation(false)
    setOperation('import')
    setUploadProgress(0)

    try {
      const response = await Axios(
        buildProductImportRequest(
          selectedFile,
          SummaryApi.productImport,
          updateUploadProgress
        )
      )
      applyFinalImportResponse(response)
    } catch (error) {
      handleImportError(error)
    } finally {
      activeRequestRef.current = false
      setOperation(null)
      setUploadProgress(0)
    }
  }

  if (!hasAdminRole) {
    return (
      <div className='rounded-lg bg-red-100 p-4 text-sm text-red-700' role='alert'>
        Do not have permission to import products.
      </div>
    )
  }

  return (
    <section
      className='rounded-xl border border-blue-200 bg-white p-4 shadow-sm sm:p-5'
      aria-labelledby='product-import-heading'
      aria-busy={isBusy}
    >
      <div className='flex flex-wrap items-start justify-between gap-3'>
        <div>
          <h3 id='product-import-heading' className='text-lg font-semibold text-slate-800'>
            Import products
          </h3>
          <p className='mt-1 text-sm text-slate-600'>
            Use the workbook template. Maximum file size: 5 MB; maximum 500 non-empty product rows.
          </p>
        </div>
        {onClose && (
          <button
            type='button'
            onClick={onClose}
            className='rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-700'
            aria-label='Close product import'
            disabled={isBusy}
          >
            <IoClose size={20} />
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        id='product-import-file'
        type='file'
        accept='.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        onChange={handleFileChange}
        className='sr-only'
        disabled={isBusy || showImportConfirmation}
      />

      {!hasReviewedReport && (
        <>
          <div className='mt-4 flex flex-wrap items-center gap-3'>
            <DownloadTemplateButton />
            <p className='text-sm text-slate-600'>
              The workbook includes Products and Instructions sheets. Use its category and subcategory dropdowns;
              subcategories appear as “Subcategory (Parent category)”. <code>more_details</code> must be a JSON object,
              and <code>imageFileNames</code> a JSON array of exact Drive filenames. Discount is a currency amount.
            </p>
          </div>

          <form className='mt-5 grid gap-4' onSubmit={handleValidate}>
            <label
              htmlFor='product-import-file'
              className='flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-blue-300 bg-blue-50 px-4 py-5 text-center transition hover:border-blue-500 hover:bg-blue-100 focus-within:ring-2 focus-within:ring-blue-300'
            >
              <FiUploadCloud className='text-blue-600' size={28} />
              <span className='font-medium text-slate-800'>Choose an .xlsx workbook</span>
              <span className='text-sm text-slate-600'>The workbook is validated only after you submit.</span>
            </label>

            {selectedFile && (
              <div className='flex items-center gap-3 rounded-lg border border-blue-100 bg-white px-3 py-2'>
                <FiFileText className='shrink-0 text-blue-600' size={20} />
                <div className='min-w-0 flex-1'>
                  <p className='truncate text-sm font-medium text-slate-800'>{selectedFile.name}</p>
                  <p className='text-xs text-slate-500'>{formatFileSize(selectedFile.size)}</p>
                </div>
                <button
                  type='button'
                  onClick={() => {
                    setSelectedFile(null)
                    if (fileInputRef.current) fileInputRef.current.value = ''
                  }}
                  disabled={isBusy || showImportConfirmation}
                  className='rounded-md p-1 text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50'
                  aria-label='Remove selected workbook'
                >
                  <IoClose size={18} />
                </button>
              </div>
            )}

            <div>
              <button
                type='submit'
                disabled={!selectedFile || isBusy || showImportConfirmation}
                className='rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600'
              >
                {operation === 'validate' ? 'Validating...' : 'Validate workbook'}
              </button>
            </div>
          </form>
        </>
      )}

      {hasReviewedReport && selectedFile && (
        <div className='mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-2 dark:border-slate-700 dark:bg-slate-800'>
          <FiFileText className='shrink-0 text-blue-600' size={20} />
          <div className='min-w-0 flex-1'>
            <p className='truncate text-sm font-medium text-slate-800'>{selectedFile.name}</p>
            <p className='text-xs text-slate-500'>
              {finalReport ? 'Imported workbook' : 'Validated workbook'} · {formatFileSize(selectedFile.size)}
            </p>
          </div>
          <button
            type='button'
            onClick={() => fileInputRef.current?.click()}
            disabled={isBusy || showImportConfirmation}
            className='rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm font-medium text-blue-700 transition hover:bg-blue-50 disabled:opacity-50'
          >
            Choose another workbook
          </button>
        </div>
      )}

      {isBusy && (
        <div aria-live='polite' className='mt-4 space-y-2'>
          <div className='flex justify-between text-sm text-slate-600'>
            <span>
              {uploadProgress === 100
                ? operation === 'validate' ? 'Reviewing workbook...' : 'Importing products...'
                : operation === 'validate' ? 'Uploading workbook for validation...' : 'Uploading workbook...'}
            </span>
            {uploadProgress > 0 && <span>{uploadProgress}%</span>}
          </div>
          <div className='h-2 overflow-hidden rounded-full bg-blue-100'>
            <div
              className='h-full rounded-full bg-blue-600 transition-all'
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {validationReport && (
        <>
          <ResultSummary report={validationReport} mode='validation' />
          {canImport && (
            <div className='mt-4 flex flex-wrap items-center gap-3'>
              <button
                type='button'
                onClick={() => setShowImportConfirmation(true)}
                disabled={isBusy || Boolean(finalReport)}
                className='rounded-lg bg-green-700 px-4 py-2 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50'
              >
                Import {validationReport.validCount} valid row(s)
              </button>
              <span className='text-sm text-slate-600'>
                The server revalidates during import, so final results may differ from this preview.
              </span>
            </div>
          )}
        </>
      )}

      {finalReport && (
        <>
          <p className='mt-5 text-sm text-slate-600'>
            The server revalidated the workbook during import; these final results may differ from the preview.
          </p>
          <ResultSummary report={finalReport} mode='final' />
        </>
      )}

      {showImportConfirmation && canImport && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4'>
          <div
            role='dialog'
            aria-modal='true'
            aria-labelledby='confirm-product-import-heading'
            className='w-full max-w-lg rounded-xl bg-white p-5 shadow-xl'
          >
            <h4 id='confirm-product-import-heading' className='text-lg font-semibold text-slate-800'>
              Confirm product import
            </h4>
            <p className='mt-3 text-sm leading-6 text-slate-600'>
              Import {validationReport.validCount} valid row(s). The {validationReport.skippedCount} duplicate row(s)
              will be skipped. {validationReport.failedCount > 0 &&
                `${validationReport.failedCount} failed validation row(s) will be reported, not imported. `}
              The server revalidates the workbook during import, so final results may differ from this preview.
            </p>
            <div className='mt-5 flex justify-end gap-3'>
              <button
                type='button'
                onClick={() => setShowImportConfirmation(false)}
                className='rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50'
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={handleConfirmImport}
                disabled={isBusy}
                className='rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50'
              >
                Confirm and import
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default ProductImportPanel
