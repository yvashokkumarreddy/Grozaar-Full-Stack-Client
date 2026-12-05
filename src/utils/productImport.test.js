import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildProductImportRequest,
  buildTemplateDownloadRequest,
  canImportValidatedFile,
  downloadProductImportTemplate,
  getProductImportErrorMessage,
  PRODUCT_IMPORT_TEMPLATE_FILENAME,
  validateProductImportResponse,
  validateProductImportReport,
  validateProductImportValidationResponse,
} from './productImport.js'

test('downloads the workbook as a blob and saves it with the template filename', async () => {
  const templateApi = { url: '/product/download-template', method: 'post' }
  const blob = new Blob(['workbook'])
  let request
  let savedFile

  await downloadProductImportTemplate({
    client: async (config) => {
      request = config
      return { data: blob }
    },
    templateApi,
    saveFile: (data, filename) => {
      savedFile = { data, filename }
    },
  })

  assert.deepEqual(request, { ...templateApi, responseType: 'blob' })
  assert.deepEqual(savedFile, { data: blob, filename: PRODUCT_IMPORT_TEMPLATE_FILENAME })
})

test('builds a multipart import request with the workbook in the file field', () => {
  const workbook = new Blob(['workbook'], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const importApi = { url: '/product/import', method: 'post' }
  const onUploadProgress = () => {}
  const request = buildProductImportRequest(workbook, importApi, onUploadProgress)

  assert.equal(request.url, importApi.url)
  assert.equal(request.method, importApi.method)
  assert.equal(request.data.get('file').name, 'blob')
  assert.equal(request.onUploadProgress, onUploadProgress)
  assert.equal(request.headers, undefined)
})

test('builds the validation request with the same multipart file field', () => {
  const workbook = new Blob(['workbook'])
  const request = buildProductImportRequest(workbook, {
    url: '/product/import/validate',
    method: 'post',
  })

  assert.equal(request.url, '/product/import/validate')
  assert.equal(request.method, 'post')
  assert.equal(request.data.get('file').type, workbook.type)
  assert.equal(request.headers, undefined)
})

test('reads validation counts and row-level statuses from a successful response', () => {
  const report = validateProductImportValidationResponse({
    status: 200,
    data: {
      validCount: 1,
      valid: [{ rowNumber: 2, name: 'Rice' }],
      skippedCount: 1,
      skipped: [{ rowNumber: 3, reason: 'Duplicate product' }],
      failedCount: 0,
      failed: [],
    },
  })

  assert.equal(report.canImport, true)
  assert.equal(report.validCount, 1)
  assert.equal(report.valid[0].rowNumber, 2)
  assert.equal(report.skipped[0].reason, 'Duplicate product')
})

test('allows importing when validation has both valid and failed rows', () => {
  const report = validateProductImportValidationResponse({
    status: 207,
    data: {
      validCount: 1,
      valid: [{ rowNumber: 2, name: 'Rice' }],
      skippedCount: 0,
      skipped: [],
      failedCount: 1,
      failed: [{ rowNumber: 3, reason: 'Invalid categoryId' }],
    },
  })

  assert.equal(report.canImport, true)
  assert.deepEqual(report.failed[0], { rowNumber: 3, reason: 'Invalid categoryId' })
})

test('blocks importing when every row is invalid or validation belongs to another file', () => {
  const selectedFile = {}
  const validReport = { validCount: 1, failedCount: 0 }

  assert.equal(canImportValidatedFile(selectedFile, selectedFile, validReport), true)
  assert.equal(canImportValidatedFile(selectedFile, selectedFile, { validCount: 0, failedCount: 2 }), false)
  assert.equal(canImportValidatedFile(selectedFile, {}, validReport), false)
  assert.equal(canImportValidatedFile(null, null, validReport), false)
})

test('classifies a complete final import report as successful', () => {
  const report = validateProductImportReport({
    createdCount: 2,
    skippedCount: 1,
    failedCount: 0,
    created: [
      { rowNumber: 2, productId: 'p-1', name: 'Rice' },
      { rowNumber: 3, productId: 'p-2', name: 'Milk' },
    ],
    skipped: [{ rowNumber: 4, reason: 'Product already exists' }],
    failed: [],
  })

  assert.equal(report.outcome, 'success')
  assert.equal(report.createdCount, 2)
})

test('classifies partial failures and preserves their row details', () => {
  const report = validateProductImportReport({
    createdCount: 1,
    skippedCount: 0,
    failedCount: 1,
    created: [{ rowNumber: 2, productId: 'p-1', name: 'Rice' }],
    skipped: [],
    failed: [{ rowNumber: 3, reason: 'Image file was not found' }],
  })

  assert.equal(report.outcome, 'partial-success')
  assert.deepEqual(report.failed[0], { rowNumber: 3, reason: 'Image file was not found' })
})

test('uses HTTP 207 import results to report created and failed rows as partial success', () => {
  const report = validateProductImportResponse({
    status: 207,
    data: {
      success: false,
      createdCount: 1,
      skippedCount: 1,
      failedCount: 1,
      created: [{ rowNumber: 2, productId: 'p-1', name: 'Rice' }],
      skipped: [{ rowNumber: 3, reason: 'Duplicate product' }],
      failed: [{ rowNumber: 4, reason: 'Image file not found' }],
    },
  })

  assert.equal(report.outcome, 'partial-success')
  assert.equal(report.createdCount, 1)
  assert.deepEqual(report.created[0], { rowNumber: 2, productId: 'p-1', name: 'Rice' })
  assert.deepEqual(report.failed[0], { rowNumber: 4, reason: 'Image file not found' })
})

test('rejects malformed validation and final import reports', () => {
  assert.throws(
    () => validateProductImportValidationResponse({ status: 207, data: { validCount: 1 } }),
    /invalid product validation report/i
  )
  assert.throws(() => validateProductImportReport({ createdCount: 1 }), /invalid product import report/i)
})

test('maps authorization, file-limit, service, and network errors to clear messages', () => {
  assert.equal(
    getProductImportErrorMessage({ response: { status: 400, data: { message: 'Workbook validation failed' } } }),
    'Workbook validation failed'
  )
  assert.match(getProductImportErrorMessage({ response: { status: 401 } }), /sign in again/i)
  assert.equal(
    getProductImportErrorMessage({ response: { status: 403, data: { message: 'Admin access required' } } }),
    'Admin access required'
  )
  assert.match(getProductImportErrorMessage({ response: { status: 413 } }), /5 MB/i)
  assert.match(getProductImportErrorMessage({ response: { status: 503 } }), /Drive configuration/i)
  assert.match(getProductImportErrorMessage({ request: {} }), /connect to the server/i)
})
