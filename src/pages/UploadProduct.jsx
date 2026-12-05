import { useState } from 'react'
import { FaCloudUploadAlt } from "react-icons/fa";
import uploadImage from '../utils/UploadImage';
import Loading from '../components/Loading';
import ViewImage from '../components/ViewImage';
import { MdDelete } from "react-icons/md";
import { useSelector } from 'react-redux'
import AddFieldComponent from '../components/AddFieldComponent';
import Axios from '../utils/Axios';
import SummaryApi from '../common/SummaryApi';
import AxiosToastError from '../utils/AxiosToastError';
import successAlert from '../utils/SuccessAlert';

const UploadProduct = () => {
  const [data,setData] = useState({
      name : "",
      image : [],
      category : [],
      categoryId: "",
      subCategoryId: "",
      subCategory : [],
      unit : "",
      stock : "",
      price : "",
      discount : "",
      description : "",
      more_details : {},
  })
  const [imageLoading,setImageLoading] = useState(false)
  const [submitting,setSubmitting] = useState(false)
  const [ViewImageURL,setViewImageURL] = useState("")
  const allCategory = useSelector(state => state.product.allCategory)
  const allSubCategory = useSelector(state => state.product.allSubCategory)

  const [openAddField,setOpenAddField] = useState(false)
  const [fieldName,setFieldName] = useState("")

  const handleChange = (e)=>{
    const { name, value} = e.target 
    setData((preve)=>({ ...preve, [name]  : value }))
  }

  const handleUploadImage = async(e)=>{
    const file = e.target.files[0]
    if(!file) return 
    setImageLoading(true)
    const response = await uploadImage(file)
    const { data : ImageResponse } = response
    const imageUrl = ImageResponse.data.url 
    setData((preve)=>({ ...preve, image : [...preve.image,imageUrl] }))
    setImageLoading(false)
  }

  const handleDeleteImage = async(index)=>{
    data.image.splice(index,1)
    setData((preve)=>({ ...preve }))
  }

  const handleAddField = ()=>{
    setData((preve)=>({
        ...preve,
        more_details : {
          ...preve.more_details,
          [fieldName] : ""
        }
    }))
    setFieldName("")
    setOpenAddField(false)
  }
  
// console.log("allcategores",allCategory)
// console.log("allsubcategories",allSubCategory)
  const handleSubmit = async(e)=>{
    e.preventDefault()
    try {
      setSubmitting(true)
      const response = await Axios({ ...SummaryApi.createProduct, data : data })
      const { data : responseData} = response
      if(responseData.success){
        successAlert(responseData.message)
        setData({
          name : "",
          image : [],
          category : [],
          categoryId: "",
          subCategoryId: "",
          subCategory : [],
          unit : "",
          stock : "",
          price : "",
          discount : "",
          description : "",
          more_details : {},
        })
      }
    } catch (error) {
      AxiosToastError(error)
    } finally {
      setSubmitting(false)
    }
  }
  // console.log("all categories", allCategory)

  return (
    <section className='mx-auto w-full max-w-5xl space-y-5'>
      <header className='border-b border-slate-100 pb-4'>
        <p className='text-xs font-semibold uppercase tracking-wide text-blue-700'>Catalog</p>
        <h1 className='mt-1 text-2xl font-semibold text-slate-900'>Upload Product</h1>
        <p className='mt-1 text-sm text-slate-600'>Add product details, pricing, stock, and images.</p>
      </header>
      <div className='rounded-xl border border-slate-200 bg-white p-4 sm:p-6'>
        <form className='grid gap-5' onSubmit={handleSubmit}>
          <div className='grid gap-1'>
            <label htmlFor='name' className='font-medium text-slate-700'>Name</label>
            <input id='name' type='text' placeholder='Enter product name' name='name' value={data.name} onChange={handleChange} required className='min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none transition focus:border-blue-500' />
          </div>
          <div className='grid gap-1'>
            <label htmlFor='description' className='font-medium text-slate-700'>Description</label>
            <textarea id='description' placeholder='Enter product description' name='description' value={data.description} onChange={handleChange} required rows={4} className='min-h-28 rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none transition focus:border-blue-500 resize-y' />
          </div>
          <div>
            <p className='font-medium text-slate-700'>Images</p>
            <label htmlFor='productImage' className='mt-2 flex min-h-28 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50 p-4 transition hover:bg-blue-100'>
              <div className='text-center flex justify-center items-center flex-col'>
                {imageLoading ? <Loading/> : <><FaCloudUploadAlt size={35}/><p>Upload Image</p></>}
              </div>
              <input type='file' id='productImage' className='sr-only' accept='image/*' onChange={handleUploadImage} aria-label='Upload product image' />
            </label>
            <div className='flex flex-wrap gap-4'>
              {data.image.map((img,index) => (
                <div key={`${img}-${index}`} className='h-20 mt-1 w-20 min-w-20 bg-blue-50 border relative group'>
                  <img src={img} alt={`uploaded-${index}`} className='w-full h-full object-scale-down cursor-pointer' onClick={()=>setViewImageURL(img)} />
                  <button type='button' aria-label={`Remove product image ${index + 1}`} onClick={()=>handleDeleteImage(index)} className='absolute bottom-1 right-1 rounded bg-red-600 p-2 text-white transition hover:bg-red-700 focus-visible:block sm:opacity-0 sm:group-hover:opacity-100'><MdDelete aria-hidden='true'/></button>
                </div>
              ))}
            </div>
          </div>

{/* Category Dropdown */}
<div className="grid gap-1">
  <label className="font-medium text-slate-700">Category</label>
  <select
    className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500"
    value={data.categoryId}
    onChange={(e) => {
      setData((prev) => ({
        ...prev,
        categoryId: Number(e.target.value),
        subCategoryId: "", // reset subCategory when category changes
      }));
    }}
  >
    <option value="">Select Category</option>
    {allCategory.map((c) => (
      <option key={c.categoryId} value={c.categoryId}>
        {c.name}
      </option>
    ))}
  </select>
</div>


{/* SubCategory Dropdown (depends on Category) */}
<div className="grid gap-1">
  <label className="font-medium">Sub Category</label>
<select
  className='min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500'
  value={data.subCategoryId}
  onChange={(e) =>
    setData(prev => ({
      ...prev,
      subCategoryId: Number(e.target.value)   // 🔥 convert to number
    }))
  }
>
  <option value="">Select Subcategory</option>
  {allSubCategory
    .filter(sc => sc.categoryId === Number(data.categoryId))   // 🔥 ensure both are numbers
    .map(sc => (
      <option key={sc.subCategoryId} value={sc.subCategoryId}>
        {sc.name}
      </option>
    ))}
</select>

</div>




          <div className='grid gap-1'>
            <label htmlFor='unit' className='font-medium text-slate-700'>Unit</label>
            <input id='unit' type='text' placeholder='Enter product unit' name='unit' value={data.unit} onChange={handleChange} required className='min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500' />
          </div>

          <div className='grid gap-1'>
            <label htmlFor='stock' className='font-medium text-slate-700'>Number of Stock</label>
            <input id='stock' type='number' placeholder='Enter product stock' name='stock' value={data.stock} onChange={handleChange} required className='min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500' />
          </div>

          <div className='grid gap-1'>
            <label htmlFor='price' className='font-medium text-slate-700'>Price</label>
            <input id='price' type='number' placeholder='Enter product price' name='price' value={data.price} onChange={handleChange} required className='min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500' />
          </div>

          <div className='grid gap-1'>
            <label htmlFor='discount' className='font-medium text-slate-700'>Discount</label>
            <input id='discount' type='number' placeholder='Enter product discount' name='discount' value={data.discount} onChange={handleChange} required className='min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500' />
          </div>

          {Object?.keys(data?.more_details)?.map((k) => (
            <div key={k} className='grid gap-1'>
              <label htmlFor={k} className='font-medium'>{k}</label>
              <input id={k} type='text' value={data?.more_details[k]} onChange={(e)=>{
                const value = e.target.value 
                setData((preve)=>({
                  ...preve,
                  more_details: {
                    ...preve.more_details,
                    [k]: value
                  }
                }))
              }} required className='bg-blue-50 p-2 outline-none border focus-within:border-primary-200 rounded' />
            </div>
          ))}

          <button type='button' onClick={()=>setOpenAddField(true)} className='min-h-10 w-fit rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 transition hover:bg-blue-50'>
            Add Fields
          </button>

          <button type='submit' disabled={submitting || imageLoading} className='min-h-11 rounded-lg bg-primary-200 px-4 py-2 font-semibold text-slate-900 transition hover:bg-primary-100 disabled:cursor-not-allowed disabled:opacity-60'>
            {submitting ? 'Submitting...' : 'Submit'}
          </button>
        </form>
      </div>

      {ViewImageURL && (<ViewImage url={ViewImageURL} close={()=>setViewImageURL("")} />)}
      {openAddField && (<AddFieldComponent value={fieldName} onChange={(e)=>setFieldName(e.target.value)} submit={handleAddField} close={()=>setOpenAddField(false)} />)}
    </section>
  )
}

export default UploadProduct
