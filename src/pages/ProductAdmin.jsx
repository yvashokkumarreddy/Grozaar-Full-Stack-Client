import { useEffect, useState } from 'react'
import SummaryApi from '../common/SummaryApi'
import AxiosToastError from '../utils/AxiosToastError'
import Axios from '../utils/Axios'
import PageSkeleton from '../components/PageSkeleton'
import ProductCardAdmin from '../components/ProductCardAdmin'
import PaginationControls from '../components/PaginationControls'
import { IoSearchOutline } from "react-icons/io5";
import { useLocation } from 'react-router-dom'
import ProductImportPanel from '../components/ProductImportPanel'
import NoData from '../components/NoData'

const ProductAdmin = () => {
  const [productData,setProductData] = useState([])
  const [page,setPage] = useState(1)
  const [limit,setLimit] = useState(10)
  const [loading,setLoading] = useState(true)
  const [error,setError] = useState("")
  const [totalPageCount,setTotalPageCount] = useState(1)
  const [search,setSearch] = useState("")
  const [showProductImport, setShowProductImport] = useState(false)
  const location = useLocation();
  // const searchParams = new URLSearchParams(location.search);
  const searchText = location.search.slice(3)
  const fetchProductData = async(pageNum = page)=>{
    try {
        setLoading(true)
        setError("")
        const response = await Axios({
        ...SummaryApi.searchProduct,
        data: { search: search, page: pageNum, limit },
      });

        const { data : responseData } = response 
      // console.log("ashpkkoko",responseData)
        if(responseData.success){
          setTotalPageCount(responseData.totalPage)
          setProductData(responseData.data)
        }

    } catch (error) {
      setError("Failed to load products. Please try again.")
      AxiosToastError(error)
    }finally{
      setLoading(false)
    }
  }

   useEffect(() => {
      setPage(1);
      fetchProductData(1);
    }, [searchText]);
  useEffect(()=>{
    fetchProductData(page)
  },[page,limit])

  const handleOnChange = (e)=>{
    const { value } = e.target
    // console.log("vaukessssss", value)
    setSearch(value)
    setPage(1)
  }

  useEffect(()=>{
    let flag = true 

    const interval = setTimeout(() => {
      if(flag){
        fetchProductData()
        flag = false
      }
    }, 300);

    return ()=>{
      clearTimeout(interval)
    }
  },[search])

  if (loading && productData.length === 0) {
    return <PageSkeleton variant='catalog' label='Loading products' />
  }
  
    return (
    <section className='min-w-0 space-y-5'>
        <header className='flex flex-wrap items-center gap-3 border-b border-slate-100 pb-4'>
                <div className='mr-auto'>
                  <p className='text-xs font-semibold uppercase tracking-wide text-blue-700'>Catalog</p>
                  <h1 className='mt-1 text-2xl font-semibold text-slate-900'>Products</h1>
                </div>
                <button
                  type='button'
                  aria-expanded={showProductImport}
                  onClick={() => setShowProductImport((isOpen) => !isOpen)}
                  className='min-h-11 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800'
                >
                  {showProductImport ? 'Close import' : 'Import products'}
                </button>
                <div className='flex min-h-11 w-full max-w-sm items-center gap-3 rounded-lg border border-slate-300 bg-white px-3 py-2 focus-within:border-blue-500'>
                  <IoSearchOutline aria-hidden='true' size={22}/>
                  <input
                    type='text'
                    aria-label='Search products'
                    placeholder='Search product here ...' 
                    className='h-full min-w-0 w-full bg-transparent outline-none'
                    value={search}
                    onChange={handleOnChange}
                  />
                </div>
        </header>
        {showProductImport && (
          <div className='rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4'>
            <ProductImportPanel onClose={() => setShowProductImport(false)} />
          </div>
        )}
        {error && (
          <div role='alert' className='flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800'>
            <span>{error}</span>
            <button type='button' onClick={() => fetchProductData(page)} className='font-semibold underline underline-offset-2'>Retry</button>
          </div>
        )}
        {loading && <p role='status' className='sr-only'>Updating products</p>}

        <div className='min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-5'>
            <div className='min-h-[30vh]' aria-busy={loading}>
              {!loading && !error && productData.length === 0 ? <NoData /> : (
              <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'>
                {
                  productData.map((p) => (
                    <ProductCardAdmin key={p.productId} data={p} fetchProductData={fetchProductData} />
                  ))
                }
              </div>
              )}
            </div>
            
            <div className='-mx-3 -mb-3 mt-4 rounded-b-xl bg-slate-100 px-3 py-2 sm:-mx-5 sm:-mb-5 sm:px-5 dark:bg-slate-900'>
              <PaginationControls
                label='Products'
                page={page}
                pageCount={totalPageCount}
                pageSize={limit}
                onPageChange={setPage}
                onPageSizeChange={(pageSize) => {
                  setLimit(pageSize)
                  setPage(1)
                }}
                disabled={loading}
              />
            </div>
        </div>
    </section>
  )
}

export default ProductAdmin
