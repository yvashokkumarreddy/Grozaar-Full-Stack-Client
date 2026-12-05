// import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { NavLink } from 'react-router-dom'
import Divider from './Divider'
import Axios from '../utils/Axios'
import SummaryApi from '../common/SummaryApi'
import { logout } from '../store/userSlice'
// import toast from 'react-hot-toast'
import AxiosToastError from '../utils/AxiosToastError'
import { HiOutlineExternalLink } from "react-icons/hi";
import { RiLogoutCircleFill } from "react-icons/ri";
import { FaUpload,FaProductHunt, FaCartPlus,FaLocationDot    } from "react-icons/fa6";
import { BiSolidCategoryAlt } from "react-icons/bi";
import { MdCategory } from "react-icons/md";
import { CgImport, CgProfile } from "react-icons/cg";

import isAdmin from '../utils/isAdmin'
import { getAccountMenuItems } from '../utils/accountMenu'
import axios from 'axios'
import { useGlobalContext } from '../provider/GlobalProvider'

const UserMenu = ({close}) => {
   const user = useSelector((state)=> state.user)
   const dispatch = useDispatch()
   const { fetchOrder, fetchAllOrders } = useGlobalContext()
   const menuItemClass = ({ isActive }) => `flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 ${
      isActive ? 'bg-blue-50 text-blue-800 ring-1 ring-inset ring-blue-100' : 'text-slate-700 hover:bg-blue-50 hover:text-blue-700'
   }`
   const menuIconClass = 'h-4 w-4 shrink-0 text-blue-600'
   const menuIcons = {
      category: BiSolidCategoryAlt,
      subcategory: MdCategory,
      upload: FaUpload,
      product: FaProductHunt,
      orders: FaCartPlus,
      address: FaLocationDot,
      import: CgImport,
   }
   const menuItems = getAccountMenuItems(isAdmin(user.role))

   const handleLogout = async()=>{
        try {
          const response = await Axios({
             ...SummaryApi.logout
          })
          // console.log("logout",response)
          if(response.data.success){
            if(close){
              close()
            }
            dispatch(logout())
            localStorage.clear()
            localStorage.removeItem("token");
            localStorage.removeItem("refreshToken");
             axios.defaults.headers.common['Authorization'] = '';
            window.location.href = "/login";
          }
        } catch (error) {
          console.log(error)
          AxiosToastError(error)
        }
   }

   const handleClose = ()=>{
      if(close){
        close()
      }
      }
      const handleApiCall = ()=>{
        if(close){
        close()
      }
      fetchOrder()
   }
   const handleAllorders = ()=>{
        if(close){
        close()
      }
       fetchAllOrders()
    }
  return (
    <div className='space-y-3'>
      <NavLink
        onClick={handleClose}
        to={"/dashboard/profile"}
        end
        className={({ isActive }) => `flex min-h-12 min-w-0 items-center gap-3 rounded-lg px-2 py-2 transition ${
          isActive ? 'bg-blue-50 ring-1 ring-inset ring-blue-100' : 'hover:bg-blue-50'
        }`}
        aria-label={`View profile for ${user.name || user.mobile || 'Account'}`}
      >
        <CgProfile className='h-10 w-10 shrink-0 rounded-full bg-blue-50 p-2 text-blue-600' />
        <span className='min-w-0 flex-1'>
          <span className='block truncate text-sm font-semibold text-slate-800'>{user.name || user.mobile || 'Account'}</span>
          {user.role === 'ADMIN' && (
            <span className='mt-1 inline-flex rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-blue-700'>
              Admin
            </span>
          )}
        </span>
        <HiOutlineExternalLink className='h-4 w-4 shrink-0 text-blue-600' />
      </NavLink>

      <Divider />

      <nav className='grid gap-1' aria-label='Account navigation'>
        {menuItems.map((item) => {
          const Icon = menuIcons[item.icon]
          const onClick = item.key === 'orders'
            ? handleAllorders
            : item.key === 'myOrders'
              ? handleApiCall
              : handleClose

          return (
            <NavLink key={item.key} onClick={onClick} to={item.to} className={menuItemClass}>
              <Icon aria-hidden='true' className={menuIconClass} />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <Divider />

      <button
        type='button'
        onClick={handleLogout}
        className='flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500'
      >
        <RiLogoutCircleFill className='h-4 w-4 shrink-0' />
        <span>Log out</span>
      </button>
    </div>
  )
}

export default UserMenu
