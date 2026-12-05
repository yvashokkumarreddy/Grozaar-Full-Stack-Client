import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Axios from '../utils/Axios'
import SummaryApi from '../common/SummaryApi'
import toast from 'react-hot-toast'
import {
  downloadProductImportTemplate,
  getProductImportErrorMessage,
} from '../utils/productImport'

const saveBlob = (blob, filename) => {
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => window.URL.revokeObjectURL(url), 1000)
}

const DownloadTemplateButton = () => {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleDownload = async () => {
    if (loading) return
    setLoading(true)
    try {
      await downloadProductImportTemplate({
        client: Axios,
        templateApi: SummaryApi.dataImports,
        saveFile: saveBlob,
      })
      toast.success('Template downloaded successfully!')
    } catch (err) {
      toast.error(getProductImportErrorMessage(err))
      if (err?.response?.status === 401) {
        navigate('/login')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleDownload}
      className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700 transition disabled:opacity-50"
      disabled={loading}
    >
      {loading ? 'Downloading...' : '📥 Download Product Template' }
    </button>
  )
}

export default DownloadTemplateButton
