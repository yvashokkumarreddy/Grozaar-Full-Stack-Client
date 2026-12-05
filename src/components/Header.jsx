import { useEffect, useRef, useState } from 'react'
import logo from '../assets/logo.png'
import Search from './Search'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FaRegCircleUser } from "react-icons/fa6";
import useMobile from '../hooks/useMobile';
import { BsCart4 } from "react-icons/bs";
import { useDispatch, useSelector } from 'react-redux';
import { GoTriangleDown, GoTriangleUp } from "react-icons/go";
import UserMenu from './UserMenu';
import { pricewithDiscount } from '../utils/PriceWithDiscount'
import { DisplayPriceInRupees } from '../utils/DisplayPriceInRupees';
import DisplayCartItem from './DisplayCartItem';
import isAdmin from '../utils/isAdmin';
import { RiLogoutCircleRFill } from "react-icons/ri";
import SummaryApi from '../common/SummaryApi';
import Axios from '../utils/Axios';
import { logout } from '../store/userSlice';
import axios from 'axios';
import AxiosToastError from '../utils/AxiosToastError';
import { FiMoon, FiSun } from 'react-icons/fi'

const Header = ({ theme, onToggleTheme }) => {
  const [isMobile] = useMobile()
  const location = useLocation()
  const isSearchPage = location.pathname === "/search"
  const navigate = useNavigate()
   const dispatch = useDispatch()
  const user = useSelector((state) => state?.user)
  const [openUserMenu, setOpenUserMenu] = useState(false)
  const cartItem = useSelector(state => state.cartItem.cart)
  const [totalPrice, setTotalPrice] = useState(0)
  const [totalQty, setTotalQty] = useState(0)
  const [openCartSection, setOpenCartSection] = useState(false)

  const userMenuRef = useRef(null)

  const redirectToLoginPage = () => {
    navigate("/login")
  }

  const handleCloseUserMenu = () => {
    setOpenUserMenu(false)
  }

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
            const themePreference = localStorage.getItem('grozaar-theme')
            localStorage.clear()
            if(themePreference) localStorage.setItem('grozaar-theme', themePreference)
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
  const handleMobileUser = () => {
    if (!user._id) {
      navigate("/login")
      return
    }
    navigate("/user")
  }

  // ✅ Close dropdown on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setOpenUserMenu(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpenUserMenu(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [])

  // ✅ total item and total price
  useEffect(() => {
    const qty = cartItem.reduce((preve, curr) => preve + curr.quantity, 0)
    setTotalQty(qty)

    const tPrice = cartItem.reduce((preve, curr) => {
      const priceAfterDiscount = pricewithDiscount(
        curr?.product?.price,
        curr?.product?.discount
      )
      return preve + priceAfterDiscount * curr.quantity
    }, 0)
    setTotalPrice(tPrice)
  }, [cartItem])

  return (
    <header className='sticky top-0 z-40 w-full bg-blue-500 shadow-md'>
      {
        !(isSearchPage && isMobile) && (
          <div className='mx-auto flex w-full items-center justify-between gap-4 px-3 py-1 sm:px-5 lg:gap-6 lg:px-8'>
            {/* Logo */}
            <div className='shrink-0'>
              <Link to={"/"} className='relative block h-[68px] w-32 overflow-hidden rounded-lg bg-transparent lg:h-[76px] lg:w-36'>
                <img
                  src={logo}
                  width={128}
                  height={128}
                  alt='GroZaar'
                  className='absolute left-0 top-[-28px] h-32 w-32 max-w-none object-contain lg:top-[-31px] lg:h-36 lg:w-36'
                />
              </Link>
            </div>

            {/* Search */}
            <div className='hidden min-w-0 flex-1 justify-center lg:flex'>
              <div className='w-full max-w-2xl'>
                <Search />
              </div>
            </div>

            {/* Login / Cart */}
            <div className='flex shrink-0 items-center'>
              <button
                type='button'
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                aria-pressed={theme === 'dark'}
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                onClick={onToggleTheme}
                className='mr-1 inline-flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
              >
                {theme === 'dark' ? <FiSun aria-hidden='true' size={20} /> : <FiMoon aria-hidden='true' size={20} />}
              </button>

              {/* Mobile user icon */}
              <button
                type='button'
                aria-label={user?._id ? 'Your account' : 'Login'}
                className='rounded-full p-2 text-white transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:hidden'
                onClick={handleMobileUser}
              >
                <FaRegCircleUser size={26} />
              </button>

              {/* Desktop */}
              <div className='hidden items-center gap-3 lg:flex'>
                {
                  user?.user_id ? (
                    <div className='relative' ref={userMenuRef}>
                      <button
                        type='button'
                        aria-expanded={openUserMenu}
                        onClick={() => setOpenUserMenu(prev => !prev)}
                        className='flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
                      >
                        <FaRegCircleUser size={20} />
                        <span>Account</span>
                        {
                          openUserMenu
                            ? <GoTriangleUp size={20} />
                            : <GoTriangleDown size={20} />
                        }
                      </button>
                      {
                        openUserMenu && (
                          <div className='absolute right-0 top-full z-50 pt-2'>
                            <div className='min-w-64 rounded-xl border border-blue-100 bg-white p-2 text-slate-800 shadow-xl'>
                              <UserMenu close={handleCloseUserMenu} />
                            </div>
                          </div>
                        )
                      }
                    </div>
                  ) : (
                    <button
                      type='button'
                      onClick={redirectToLoginPage}
                      className='rounded-lg border border-white/40 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
                    >
                      Login
                    </button>
                  )
                }

                {/* Cart */}
               {!isAdmin(user.role) ? (
                <button
                  type='button'
                  aria-label='Open cart'
                  onClick={() => setOpenCartSection(true)}
                  className='flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-blue-800 shadow-sm transition hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
                >
                  <BsCart4 size={22} />
                  <span className='text-left text-xs font-semibold'>
                    {
                      cartItem[0] ? (
                        <span className='block leading-4'>
                          <span className='block'>{totalQty} {totalQty === 1 ? 'Item' : 'Items'}</span>
                          <span className='block'>{DisplayPriceInRupees(totalPrice)}</span>
                        </span>
                      ) : (
                        <span className='block text-sm'>My Cart</span>
                      )
                    }
                  </span>
                </button>
               ):(<button
                  type='button'
                  onClick={handleLogout}
                  className='flex items-center gap-2 rounded-lg border border-white/40 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
                >
                  <RiLogoutCircleRFill size={20} />
                  <span>Log out</span>
                </button>)
               }
              </div>
            </div>
          </div>
        )
      }

      <div className='w-full px-3 pb-2 sm:px-5 lg:hidden'>
        <Search />
      </div>

      {openCartSection &&  (
        <DisplayCartItem close={() => setOpenCartSection(false)} />
      )}
    </header>
  )
}

export default Header
