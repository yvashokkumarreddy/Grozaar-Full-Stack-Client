import { useState } from 'react'
import EditProductAdmin from './EditProductAdmin'
import { IoClose } from 'react-icons/io5'
import SummaryApi from '../common/SummaryApi'
import Axios from '../utils/Axios'
import AxiosToastError from '../utils/AxiosToastError'
import toast from 'react-hot-toast'

const ProductCardAdmin = ({ data, fetchProductData }) => {
  const [editOpen,setEditOpen]= useState(false)
  const [openDelete,setOpenDelete] = useState(false)
  const [deleting,setDeleting] = useState(false)

  const handleDeleteCancel  = ()=>{
      setOpenDelete(false)
  }

  const handleDelete = async()=>{
    try {
      setDeleting(true)
      const response = await Axios({
        ...SummaryApi.deleteProduct,
        data : {
          productId : data.productId
        }
      })

      const { data : responseData } = response

      if(responseData.success){
          toast.success(responseData.message)
          if(fetchProductData){
            fetchProductData()
          }
          setOpenDelete(false)
      }
    } catch (error) {
      AxiosToastError(error)
    } finally {
      setDeleting(false)
    }
  }
  return (
    <article className='min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-sm'>
        <div className='flex h-36 items-center justify-center rounded-lg bg-slate-50 p-2'>
            <img
               src={data?.image[0]}  
               alt={data?.name}
               loading='lazy'
               className='h-full w-full object-contain'
            />
        </div>
        <p className='mt-3 line-clamp-2 min-h-10 break-words font-medium text-slate-900'>{data?.name}</p>
        <p className='text-sm text-slate-500'>{data?.unit}</p>
        <div className='grid grid-cols-2 gap-2 py-3'>
          <button type='button' aria-label={`Edit ${data?.name}`} onClick={()=>setEditOpen(true)} className='min-h-10 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100'>Edit</button>
          <button type='button' aria-label={`Delete ${data?.name}`} onClick={()=>setOpenDelete(true)} className='min-h-10 rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-sm font-semibold text-red-700 transition hover:bg-red-100'>Delete</button>
        </div>

        {
          editOpen && (
            <EditProductAdmin fetchProductData={fetchProductData} data={data} close={()=>setEditOpen(false)}/>
          )
        }

        {
          openDelete && (
            <section className='fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/60 p-4'>
                <div role='dialog' aria-modal='true' aria-labelledby='delete-product-title' className='w-full max-w-md rounded-xl bg-white p-4 shadow-xl'>
                    <div className='flex items-center justify-between gap-4'>
                        <h3 id='delete-product-title' className='font-semibold text-slate-900'>Permanent Delete</h3>
                        <button type='button' aria-label='Close delete product dialog' onClick={()=>setOpenDelete(false)} className='rounded-lg p-2 text-slate-600 hover:bg-slate-100'>
                          <IoClose size={25}/>
                        </button>
                    </div>
                    <p className='my-2'>Are you sure want to delete permanent ?</p>
                    <div className='flex flex-wrap justify-end gap-3 py-4'>
                      <button type='button' onClick={handleDeleteCancel} className='min-h-10 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50'>Cancel</button>
                      <button type='button' disabled={deleting} onClick={handleDelete} className='min-h-10 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60'>{deleting ? 'Deleting...' : 'Delete'}</button>
                    </div>
                </div>
            </section>
          )
        }
    </article>
  )
}

export default ProductCardAdmin
