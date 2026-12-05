import UserMenu from '../components/UserMenu'
import { IoClose } from "react-icons/io5";

const UserMenuMobile = () => {
  return (
    <section className='min-h-[70vh] w-full bg-white px-3 py-3 sm:px-5'>
        <div className='mx-auto flex w-full max-w-lg items-center justify-between border-b border-slate-100 pb-3'>
          <h1 className='font-semibold text-slate-900'>My Account</h1>
          <button type='button' aria-label='Close account menu' onClick={()=>window.history.back()} className='rounded-lg p-2 text-slate-600 transition hover:bg-slate-100'>
            <IoClose aria-hidden='true' size={22}/>
          </button>
        </div>
        <div className='mx-auto w-full max-w-lg py-4'>
           <UserMenu/>
        </div>
    </section>
  )
}

export default UserMenuMobile
