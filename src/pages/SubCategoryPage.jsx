import { useEffect, useState } from 'react'
import UploadSubCategoryModel from '../components/UploadSubCategoryModel'
import AxiosToastError from '../utils/AxiosToastError'
import Axios from '../utils/Axios'
import SummaryApi from '../common/SummaryApi'
import DisplayTable from '../components/DisplayTable'
import { createColumnHelper } from '@tanstack/react-table'
import ViewImage from '../components/ViewImage'
import { MdDelete } from "react-icons/md";
import { HiPencil } from "react-icons/hi";
import EditSubCategory from '../components/EditSubCategory'
import CofirmBox from '../components/CofirmBox'
import toast from 'react-hot-toast'
import PageSkeleton from '../components/PageSkeleton'
import NoData from '../components/NoData'

const SubCategoryPage = () => {
  const [openAddSubCategory, setOpenAddSubCategory] = useState(false)
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const columnHelper = createColumnHelper()
  const [ImageURL, setImageURL] = useState("")
  const [openEdit, setOpenEdit] = useState(false)
  const [editData, setEditData] = useState({
    subCategoryId: ""
  })
  const [deleteSubCategory, setDeleteSubCategory] = useState({
    subCategoryId: ""
  })
  const [openDeleteConfirmBox, setOpenDeleteConfirmBox] = useState(false)

  const fetchSubCategory = async () => {
    try {
      setLoading(true)
      setError("")
      const response = await Axios({
        ...SummaryApi.getSubCategory
      })
      const { data: responseData } = response

      if (responseData.success) {
        setData(responseData.data)
      }
    } catch (error) {
      setError("Failed to load subcategories. Please try again.")
      AxiosToastError(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSubCategory()
  }, [])

  const column = [
    columnHelper.accessor('name', {
      header: "Name"
    }),
    columnHelper.accessor('image', {
      header: "Image",
      cell: ({ row }) => {
        return (
          <div className='flex justify-center'>
            <button
              type='button'
              aria-label={`View image for ${row.original.name}`}
              onClick={() => {
                setImageURL(row.original.image)
              }}
              className='rounded-md p-1 transition hover:bg-blue-50'
            >
              <img src={row.original.image} alt='' className='h-9 w-9 object-contain' />
            </button>
          </div>
        )
      }
    }),
    columnHelper.accessor("categoryId", {
      header: "Category ID",
      cell: ({ row }) => (
        <p className="shadow-md px-1  inline-block">{row.original.categoryId}</p>
      )
    }),
    columnHelper.accessor("subCategoryId", {
      header: "Action",
      cell: ({ row }) => {
        return (
          <div className='flex items-center justify-center gap-3'>
            <button type='button' aria-label={`Edit ${row.original.name}`} onClick={() => {
              setOpenEdit(true)
              setEditData(row.original)
            }} className='min-h-10 min-w-10 rounded-full bg-green-50 p-2 text-green-700 transition hover:bg-green-100'>
              <HiPencil size={20} />
            </button>
            <button type='button' aria-label={`Delete ${row.original.name}`} onClick={() => {
              setOpenDeleteConfirmBox(true)
              setDeleteSubCategory(row.original)
            }} className='min-h-10 min-w-10 rounded-full bg-red-50 p-2 text-red-700 transition hover:bg-red-100'>
              <MdDelete size={20} />
            </button>
          </div>
        )
      }
    })
  ]

  if (loading && data.length === 0) {
    return <PageSkeleton variant='table' label='Loading subcategories' />
  }

  const handleDeleteSubCategory = async () => {
    try {
      const response = await Axios({
        ...SummaryApi.deleteSubCategory,
        data: deleteSubCategory
      })

      const { data: responseData } = response

      if (responseData.success) {
        toast.success(responseData.message)
        fetchSubCategory()
        setOpenDeleteConfirmBox(false)
        setDeleteSubCategory({ subCategoryId: "" })
      }
    } catch (error) {
      AxiosToastError(error)
    }
  }

  return (
    <section className='space-y-5'>
      <header className='flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4'>
        <div>
          <p className='text-xs font-semibold uppercase tracking-wide text-blue-700'>Catalog</p>
          <h1 className='mt-1 text-2xl font-semibold text-slate-900'>Subcategories</h1>
        </div>
        <button
          type='button'
          onClick={() => setOpenAddSubCategory(true)}
          className='min-h-11 rounded-lg bg-primary-200 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-primary-100'
        >
          Add Subcategory
        </button>
      </header>

      {error && (
        <div role='alert' className='flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800'>
          <span>{error}</span>
          <button type='button' onClick={fetchSubCategory} className='font-semibold underline underline-offset-2'>Retry</button>
        </div>
      )}
      {loading && <p role='status' className='sr-only'>Updating subcategories</p>}
      {!loading && data.length === 0 && !error ? <NoData /> : (
        <DisplayTable
          data={data}
          column={column}
        />
      )}

      {openAddSubCategory && (
        <UploadSubCategoryModel
          close={() => setOpenAddSubCategory(false)}
          fetchData={fetchSubCategory}
        />
      )}

      {ImageURL && <ViewImage url={ImageURL} close={() => setImageURL("")} />}

      {openEdit && (
        <EditSubCategory
          data={editData}
          close={() => setOpenEdit(false)}
          fetchData={fetchSubCategory}
        />
      )}

      {openDeleteConfirmBox && (
        <CofirmBox
          cancel={() => setOpenDeleteConfirmBox(false)}
          close={() => setOpenDeleteConfirmBox(false)}
          confirm={handleDeleteSubCategory}
        />
      )}
    </section>
  )
}

export default SubCategoryPage
