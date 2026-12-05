import { Outlet, useLocation } from 'react-router-dom'
import { Suspense } from 'react'
import './App.css'
import Header from './components/Header'
import Footer from './components/Footer'
import PageSkeleton from './components/PageSkeleton'
import { Toaster } from 'react-hot-toast';
import { useEffect, useLayoutEffect, useState } from 'react';
import fetchUserDetails from './utils/fetchUserDetails';
import { setUserDetails } from './store/userSlice';
import { setAllCategory,setAllSubCategory,setLoadingCategory,setLoadingSubCategory } from './store/productSlice';
import { useDispatch } from 'react-redux';
import Axios from './utils/Axios';
import SummaryApi from './common/SummaryApi';
import { handleAddItemCart } from './store/cartProduct'
import GlobalProvider from './provider/GlobalProvider';
import { FaCartShopping } from "react-icons/fa6";
import CartMobileLink from './components/CartMobile';

const getRouteSkeletonVariant = (pathname) => {
  if (pathname.startsWith('/dashboard')) {
    if (pathname === '/dashboard/orders' || pathname === '/dashboard/myorders' || pathname === '/dashboard/subcategory') {
      return 'dashboard-table'
    }
    if (pathname === '/dashboard/category' || pathname === '/dashboard/product') return 'dashboard-catalog'
    if (pathname === '/dashboard/address') return 'dashboard-address'
    if (pathname === '/dashboard/upload-product' || pathname === '/dashboard/dataImport') return 'dashboard-form'
    return 'dashboard-account'
  }
  if (pathname.startsWith('/product/') || pathname === '/order-details' || pathname === '/user-order-details') {
    return 'details'
  }
  if (/^\/[^/]+\/[^/]+$/.test(pathname)) return 'product-list'
  if (pathname === '/') return 'home'
  if (pathname === '/search') return 'products'
  if (pathname === '/cart') return 'table'
  if (/^\/(login|register|forgot-password|verification-otp|reset-password|checkout)$/.test(pathname)) {
    return 'form'
  }
  return 'page'
}

function App() {
  const dispatch = useDispatch()
  const location = useLocation()
  const [loadingUser, setLoadingUser] = useState(true)
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('grozaar-theme')
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.style.colorScheme = theme
    localStorage.setItem('grozaar-theme', theme)
  }, [theme])
  

  const fetchUser = async () => {
    try {
      const userData = await fetchUserDetails()
      dispatch(setUserDetails(userData?.data))
    } finally {
      setLoadingUser(false)
    }
  }

  const fetchCategory = async()=>{
    try {
        dispatch(setLoadingCategory(true))
        const response = await Axios({
            ...SummaryApi.getCategory
        })
        const { data : responseData } = response

        if(responseData.success){
           dispatch(setAllCategory(responseData.data.sort((a, b) => a.name.localeCompare(b.name)))) 
        }
    } catch (error) {
        console.log(error)
    }finally{
      dispatch(setLoadingCategory(false))
    }
  }

  const fetchSubCategory = async()=>{
    dispatch(setLoadingSubCategory(true))
    try {
        const response = await Axios({
            ...SummaryApi.getSubCategory
        })
        const { data : responseData } = response

        if(responseData.success){
           dispatch(setAllSubCategory(responseData.data.sort((a, b) => a.name.localeCompare(b.name)))) 
        }
    } catch (error) {
        console.log(error)
    }finally{
      dispatch(setLoadingSubCategory(false))
    }
  }

  

  useEffect(()=>{
    fetchUser()
    fetchCategory()
    fetchSubCategory()
    // fetchCartItem()
  },[])

  return (
    <GlobalProvider loadingUser={loadingUser}>
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((currentTheme) => currentTheme === 'dark' ? 'light' : 'dark')}
      />
      <main className='min-h-[78vh] bg-slate-50 dark:bg-slate-950'>
        <Suspense fallback={<PageSkeleton variant={getRouteSkeletonVariant(location.pathname)} />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer/>
      <Toaster/>
      {
        location.pathname !== '/checkout' && (
          <CartMobileLink/>
        )
      }
    </GlobalProvider>
  )
}

export default App
