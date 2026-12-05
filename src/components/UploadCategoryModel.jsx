import { useState } from 'react'
import { IoClose } from "react-icons/io5";
import uploadImage from '../utils/UploadImage';
import Axios from '../utils/Axios';
import SummaryApi from '../common/SummaryApi';
import toast from 'react-hot-toast'
import AxiosToastError from '../utils/AxiosToastError';

const UploadCategoryModel = ({close, fetchData}) => {
    const [data,setData] = useState({
        name : "",
        image : ""
    })
    const [loading,setLoading] = useState(false)

    const handleOnChange = (e)=>{
        const { name, value} = e.target

        setData((preve)=>{
            return{
                ...preve,
                [name] : value
            }
        })
    }

    const handleSubmit = async(e)=>{
        e.preventDefault()


        try {
            setLoading(true)
            const response = await Axios({
                ...SummaryApi.addCategory,
                data : data
            })
            const { data : responseData } = response

            if(responseData.success){
                toast.success(responseData.message)
                close()
                fetchData()
            }
        } catch (error) {
            AxiosToastError(error)
        }finally{
            setLoading(false)
        }
    }

    const handleUploadCategoryImage = async(e)=>{
        const file = e.target.files[0]

        if(!file){
            return
        }

        try {
            setLoading(true)
            const response = await uploadImage(file)
            const { data : ImageResponse } = response
            setData((preve)=>({
                ...preve,
                image : ImageResponse.data.url
            }))
        } catch (error) {
            AxiosToastError(error)
        } finally {
            setLoading(false)
        }
    }
  return (
    <section className='fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-neutral-900/60 p-3 sm:p-6'>
        <div role='dialog' aria-modal='true' aria-labelledby='upload-category-title' className='my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-4 shadow-xl sm:p-6'>
            <div className='flex items-center justify-between'>
                <h1 id='upload-category-title' className='font-semibold text-slate-900'>Add Category</h1>
                <button type='button' aria-label='Close add category dialog' onClick={close} className='rounded-lg p-2 text-slate-600 transition hover:bg-slate-100'>
                    <IoClose size={25}/>
                </button>
            </div>
            <form className='my-3 grid gap-2' onSubmit={handleSubmit}>
                <div className='grid gap-1'>
                    <label id='categoryName'>Name</label>
                    <input
                        type='text'
                        id='categoryName'
                        placeholder='Enter category name'
                        value={data.name}
                        name='name'
                        onChange={handleOnChange}
                        required
                        className='min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500'
                    />
                </div>
                <div className='grid gap-1'>
                    <p className='font-medium text-slate-700'>Image</p>
                    <div className='flex gap-4 flex-col lg:flex-row items-center'>
                        <div className='flex h-36 w-full items-center justify-center rounded-lg border bg-slate-50 lg:w-36'>
                            {
                                data.image ? (
                                    <img
                                        alt='category'
                                        src={data.image}
                                        className='w-full h-full object-scale-down'
                                    />
                                ) : (
                                    <p className='text-sm text-neutral-500'>No Image</p>
                                )
                            }
                            
                        </div>
                        <label htmlFor='uploadCategoryImage' className={`inline-flex min-h-11 items-center rounded-lg border px-4 py-2 font-medium transition ${
                            !data.name || loading ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400' : 'cursor-pointer border-blue-200 text-blue-800 hover:bg-blue-50'
                        }`}>
                            Upload Image

                            <input disabled={!data.name || loading} onChange={handleUploadCategoryImage} type='file' id='uploadCategoryImage' accept='image/*' className='sr-only'/>
                        </label>
                        
                    </div>
                </div>

                <button
                    type='submit'
                    disabled={!data.name || !data.image || loading}
                    className={`
                    min-h-11 w-full rounded-lg py-2 font-semibold transition
                    ${data.name && data.image && !loading ? "bg-primary-200 hover:bg-primary-100" : "cursor-not-allowed bg-gray-300 text-slate-500"}
                    `}
                >{loading ? 'Uploading...' : 'Add Category'}</button>
            </form>
        </div>
    </section>
  )
}

export default UploadCategoryModel
