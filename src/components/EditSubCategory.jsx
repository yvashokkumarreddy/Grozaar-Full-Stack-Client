import { useState } from 'react'
import { IoClose } from "react-icons/io5";
import uploadImage from '../utils/UploadImage';
import { useSelector } from 'react-redux';
import Axios from '../utils/Axios';
import SummaryApi from '../common/SummaryApi';
import toast from 'react-hot-toast';
import AxiosToastError from '../utils/AxiosToastError';

const EditSubCategory = ({close,data,fetchData}) => {
    const [subCategoryData, setSubCategoryData] = useState({
        subCategoryId: data.subCategoryId,
        name: data.name,
        image: data.image,
        category: data.category || [],
        categoryId: data.categoryId 
        });

    const allCategory = useSelector(state => state.product.allCategory)


    const handleChange = (e)=>{
        const { name, value} = e.target 

        setSubCategoryData((preve)=>{
            return{
                ...preve,
                [name] : value
            }
        })
    }

    const handleUploadSubCategoryImage = async(e)=>{
        const file = e.target.files[0]

        if(!file){
            return
        }

        const response = await uploadImage(file)
        const { data : ImageResponse } = response

        setSubCategoryData((preve)=>{
            return{
                ...preve,
                image : ImageResponse.data.url
            }
        })
    }

    const handleSubmitSubCategory = async(e)=>{
        e.preventDefault()

        try {
            const response = await Axios({
                ...SummaryApi.updateSubCategory,
                data : subCategoryData
            })

            const { data : responseData } = response

            // console.log("responseData",responseData)
            if(responseData.success){
                toast.success(responseData.message)
                if(close){
                    close()
                }
                if(fetchData){
                    fetchData()
                }
            }

        } catch (error) {
            AxiosToastError(error)
        }
    }

  return (
    <section className='fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-neutral-900/60 p-3 sm:p-6'>
        <div role='dialog' aria-modal='true' aria-labelledby='edit-subcategory-title' className='my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-4 shadow-xl sm:p-6'>
            <div className='flex items-center justify-between gap-3'>
                <h1 id='edit-subcategory-title' className='font-semibold text-slate-900'>Edit Sub Category</h1>
                <button type='button' aria-label='Close edit subcategory dialog' onClick={close} className='rounded-lg p-2 text-slate-600 transition hover:bg-slate-100'>
                    <IoClose size={25}/>
                </button>
            </div>
            <form className='my-3 grid gap-3' onSubmit={handleSubmitSubCategory}>
                    <div className='grid gap-1'>
                        <label htmlFor='name' className='font-medium text-slate-700'>Name</label>
                        <input 
                            id='name'
                            name='name'
                            value={subCategoryData.name}
                            onChange={handleChange}
                            className='min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500'
                        />
                    </div>
                    <div className='grid gap-1'>
                        <p className='font-medium text-slate-700'>Image</p>
                        <div className='flex flex-col lg:flex-row items-center gap-3'>
                            <div className='border h-36 w-full lg:w-36 bg-blue-50 flex items-center justify-center'>
                                {
                                    !subCategoryData.image ? (
                                        <p className='text-sm text-neutral-400'>No Image</p>
                                    ) : (
                                        <img
                                            alt='subCategory'
                                            src={subCategoryData.image}
                                            className='w-full h-full object-scale-down'
                                        />
                                    )
                                }
                            </div>
                            <label htmlFor='uploadSubCategoryImage' className='inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-800 transition hover:bg-blue-50'>
                                    Upload Image
                                <input 
                                    type='file'
                                    id='uploadSubCategoryImage'
                                    accept='image/*'
                                    className='sr-only'
                                    onChange={handleUploadSubCategoryImage}
                                />
                            </label>
                            
                        </div>
                    </div>
                    <div className='grid gap-1'>
                        <label htmlFor='edit-subcategory-category' className='font-medium text-slate-700'>Select Category</label>
                        <div className='rounded-lg border border-slate-300 focus-within:border-blue-500'>
                            {/*display value**/}
                            <div className='flex flex-wrap gap-2'>
                                {
                                    subCategoryData.category.map((cat)=>{
                                        return(
                                            <p key={cat.categoryId+"selectedValue"} className='bg-white shadow-md px-1 m-1 flex items-center gap-2'>
                                                {cat.name}
                                            </p>
                                        )
                                    })
                                }
                            </div>

                            {/*select category**/}
                            <div className='grid gap-1'>
                        
                        <select
                            id='edit-subcategory-category'
                            className='min-h-11 w-full rounded-lg bg-white px-3 py-2 outline-none'
                            value={subCategoryData.categoryId}
                            onChange={(e) => {
                                const value = e.target.value;
                                const categoryDetails = allCategory.find(el => el.categoryId == value);

                                setSubCategoryData(prev => ({
                                    ...prev,
                                    categoryId: value,
                                    category: categoryDetails ? [{ _id: categoryDetails._id }] : []
                                }));
                            }}
                        >
                            <option value={""}>Select Category</option>
                            {allCategory.map(category => (
                                <option value={category?.categoryId} key={category.categoryId}>
                                    {category?.name}
                                </option>
                            ))}
                        </select>
                    </div>
                        </div>
                    </div>

                    <button
                        type='submit'
                        disabled={!subCategoryData?.name || !subCategoryData?.image || !subCategoryData?.category[0]}
                        className={`px-4 py-2 border
                            min-h-11 rounded-lg font-semibold transition
                            ${subCategoryData?.name && subCategoryData?.image && subCategoryData?.category[0] ? "border-primary-200 bg-primary-200 hover:bg-primary-100" : "cursor-not-allowed border-gray-200 bg-gray-200 text-slate-500"}
                        `}
                    >
                        Submit
                    </button>
                    
            </form>
        </div>
    </section>
  )
}

export default EditSubCategory

