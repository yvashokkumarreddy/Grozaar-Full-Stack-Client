export const PRODUCT_IMPORT_TEMPLATE_FILENAME = 'Product_Import_Template.xlsx'
export const PRODUCT_IMPORT_MAX_FILE_SIZE = 5 * 1024 * 1024

export const buildTemplateDownloadRequest = (templateApi) => ({
  ...templateApi,
  responseType: 'blob',
})

export const buildProductImportRequest = (file, importApi, onUploadProgress) => {
  const formData = new FormData()
  formData.append('file', file)

  const request = {
    ...importApi,
    data: formData,
  }

  if (onUploadProgress) {
    request.onUploadProgress = onUploadProgress
  }

  return request
}

export const validateProductImportValidationResponse = (response) => {
  if (![200, 207].includes(response?.status)) {
    throw new Error('The server returned an unexpected validation status.')
  }

  const report = response.data
  const countFields = ['validCount', 'skippedCount', 'failedCount']
  const resultFields = ['valid', 'skipped', 'failed']

  if (
    !report ||
    countFields.some((field) => !Number.isInteger(report[field]) || report[field] < 0) ||
    resultFields.some((field) => !Array.isArray(report[field]))
  ) {
    throw new Error('The server returned an invalid product validation report.')
  }

  return {
    ...report,
    canImport: report.validCount > 0,
  }
}

export const canImportValidatedFile = (file, validatedFile, validationReport) => (
  Boolean(
    file &&
    file === validatedFile &&
    validationReport?.validCount > 0
  )
)

export const downloadProductImportTemplate = async ({ client, templateApi, saveFile }) => {
  const response = await client(buildTemplateDownloadRequest(templateApi))
  await saveFile(response.data, PRODUCT_IMPORT_TEMPLATE_FILENAME)
  return response
}

export const validateProductImportReport = (report) => {
  const countFields = ['createdCount', 'skippedCount', 'failedCount']
  const resultFields = ['created', 'skipped', 'failed']

  if (
    !report ||
    countFields.some((field) => !Number.isInteger(report[field]) || report[field] < 0) ||
    resultFields.some((field) => !Array.isArray(report[field]))
  ) {
    throw new Error('The server returned an invalid product import report.')
  }

  return {
    ...report,
    outcome: report.failedCount > 0
      ? report.createdCount > 0 ? 'partial-success' : 'failed'
      : 'success',
  }
}

export const validateProductImportResponse = (response) => {
  if (![200, 207].includes(response?.status)) {
    throw new Error('The server returned an unexpected import status.')
  }

  return validateProductImportReport(response.data)
}

export const getProductImportErrorMessage = (error) => {
  const status = error?.response?.status
  const serverMessage = error?.response?.data?.message
  const readableServerMessage = typeof serverMessage === 'string' ? serverMessage : null

  if (status === 400) {
    return readableServerMessage || 'The workbook could not be processed. Check the template and its rows.'
  }
  if (status === 401) {
    return readableServerMessage || 'Your session has expired. Please sign in again.'
  }
  if (status === 403) {
    return readableServerMessage || 'You do not have permission to import products.'
  }
  if (status === 413) {
    return 'The workbook exceeds the 5 MB upload limit.'
  }
  if (status === 503) {
    return 'Product import is unavailable because the backend Drive configuration is unavailable.'
  }
  if (error?.request || error?.code === 'ERR_NETWORK') {
    return 'Could not connect to the server. Check your connection and try again.'
  }

  return readableServerMessage || error?.message || 'The product import request failed. Please try again.'
}
