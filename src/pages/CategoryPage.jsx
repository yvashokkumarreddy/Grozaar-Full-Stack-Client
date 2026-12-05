import  { useEffect, useState } from 'react'
import UploadCategoryModel from '../components/UploadCategoryModel'
import PageSkeleton from '../components/PageSkeleton'
import NoData from '../components/NoData'
import Axios from '../utils/Axios'
import SummaryApi from '../common/SummaryApi'
import EditCategory from '../components/EditCategory'
import CofirmBox from '../components/CofirmBox'
import toast from 'react-hot-toast'
import AxiosToastError from '../utils/AxiosToastError'
// import { useSelector } from 'react-redux'

const CategoryPage = () => {
    const [openUploadCategory,setOpenUploadCategory] = useState(false)
    const [loading,setLoading] = useState(true)
    const [error,setError] = useState("")
    const [categoryData,setCategoryData] = useState([])
    const [openEdit,setOpenEdit] = useState(false)
    const [editData,setEditData] = useState({
        name : "",
        image : "",
    })
    const [openConfimBoxDelete,setOpenConfirmBoxDelete] = useState(false)
    const [deleteCategory,setDeleteCategory] = useState({
        categoryId : ""
    })
    // const allCategory = useSelector(state => state.product.allCategory)


    // useEffect(()=>{
    //     setCategoryData(allCategory)
    // },[allCategory])
    
    const fetchCategory = async()=>{
        try {
            setLoading(true)
            setError("")
            const response = await Axios({
                ...SummaryApi.getCategory
            })
            const { data : responseData } = response

            if(responseData.success){
                setCategoryData(responseData.data)
            }
        } catch (error) {
            setError("Failed to load categories. Please try again.")
            AxiosToastError(error)
        }finally{
            setLoading(false)
        }
    }

    useEffect(()=>{
        fetchCategory()
    },[])

    const handleDeleteCategory = async()=>{
        try {
            const response = await Axios({
                ...SummaryApi.deleteCategory,
                data : deleteCategory
            })

            const { data : responseData } = response

            if(responseData.success){
                toast.success(responseData.message)
                fetchCategory()
                setOpenConfirmBoxDelete(false)
            }
        } catch (error) {
            AxiosToastError(error)
        }
    }

    if (loading && categoryData.length === 0) {
        return <PageSkeleton variant='catalog' label='Loading categories' />
    }

  return (
    <section className='space-y-5'>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <p className='text-xs font-semibold uppercase tracking-wide text-blue-700'>Catalog</p>
            <h2 className="mt-1 text-2xl font-semibold text-slate-900">Categories</h2>
          </div>
          <button
            type='button'
            onClick={() => setOpenUploadCategory(true)}
            className="min-h-11 rounded-lg bg-primary-200 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-primary-100"
          >
            Add Category
          </button>
        </div>
  {/* <input type="text" placeholder="Search categories..." className="w-full mb-4 p-2 border rounded"/> */}
  {/* <table className="w-full text-left table-auto">
    <thead>
      <tr className="bg-gray-100">
        <th className="p-2">Thumbnail</th>
        <th className="p-2">Name</th>
        <th className="p-2">Status</th>
        <th className="p-2">Products</th>
        <th className="p-2">Created</th>
        <th className="p-2">Actions</th>
      </tr>
    </thead>
    <tbody>
      {categoryData.map(category => (
        <tr key={category.id} className="hover:bg-gray-50">
          <td className="p-2">
            <img src={category.image} alt="" className="w-12 h-12 rounded"/>
          </td>
          <td className="p-2 font-semibold">{category.name}</td>
          <td className="p-2">
            <span className={`px-2 py-1 rounded-full text-white ${category.active ? 'bg-green-500' : 'bg-gray-400'}`}>
              {category.active ? 'Active' : 'Inactive'}
            </span>
          </td>
          <td className="p-2">{category.productCount}</td>
          <td className="p-2">{category.createdDate}</td>
          <td className="p-2 flex gap-2">
            <button className="text-blue-500 hover:underline">Edit</button>
            <button className="text-red-500 hover:underline">Delete</button>
          </td>
        </tr>
      ))}
    </tbody>
  </table> */}
        {error && (
            <div role='alert' className='flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800'>
                <span>{error}</span>
                <button type='button' onClick={fetchCategory} className='font-semibold underline underline-offset-2'>Retry</button>
            </div>
        )}

        {
            !categoryData[0] && !loading && !error && (
                <NoData/>
            )
        }

        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4'>
            {
                categoryData.map((category)=>{
                    return(
                        <article className='overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm' key={category.categoryId}>
                            <img
                                alt={category.name}
                                src={category.image}
                                className='h-48 w-full bg-slate-50 object-contain p-3'
                            />
                            <div className='flex items-center gap-2 border-t border-slate-100 p-3'>
                                <button type='button' onClick={()=>{
                                    setOpenEdit(true)
                                    setEditData(category)
                                }} className='min-h-10 flex-1 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100'>
                                    Edit
                                </button>
                                <button type='button' onClick={()=>{
                                    setOpenConfirmBoxDelete(true)
                                    setDeleteCategory(category)
                                }} className='min-h-10 flex-1 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100'>
                                    Delete
                                </button>
                            </div>
                        </article>
                    )
                })
            }
        </div>

        {loading && <p role='status' className='sr-only'>Updating categories</p>}

        {
            openUploadCategory && (
                <UploadCategoryModel fetchData={fetchCategory} close={()=>setOpenUploadCategory(false)}/>
            )
        }

        {
            openEdit && (
                <EditCategory data={editData} close={()=>setOpenEdit(false)} fetchData={fetchCategory}/>
            )
        }

        {
           openConfimBoxDelete && (
            <CofirmBox close={()=>setOpenConfirmBoxDelete(false)} cancel={()=>setOpenConfirmBoxDelete(false)} confirm={handleDeleteCategory}/>
           ) 
        }
    </section>
  )
}

export default CategoryPage
