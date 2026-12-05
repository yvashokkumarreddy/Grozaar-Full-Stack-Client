import  { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FaRegUserCircle } from "react-icons/fa";
import UserProfileAvatarEdit from '../components/UserProfileAvatarEdit';
import Axios from '../utils/Axios';
import SummaryApi from '../common/SummaryApi';
import AxiosToastError from '../utils/AxiosToastError';
import toast from 'react-hot-toast';
import { setUserDetails } from '../store/userSlice';
import fetchUserDetails from '../utils/fetchUserDetails';
import { useGlobalContext } from '../provider/GlobalProvider'
import PageSkeleton from '../components/PageSkeleton'


const Profile = () => {
    const user = useSelector(state => state.user)
    const [openProfileAvatarEdit,setProfileAvatarEdit] = useState(false)
    const [userData,setUserData] = useState({
        name : user.name,
        email : user.email,
        mobile : user.mobile,
    })
    const [loading,setLoading] = useState(false)
    const dispatch = useDispatch()
    const { loadingUser } = useGlobalContext()

    useEffect(()=>{
        setUserData({
            name : user.name,
            email : user.email,
            mobile : user.mobile,
        })
    },[user])

    const handleOnChange  = (e)=>{
        const { name, value} = e.target 

        setUserData((preve)=>{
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
                ...SummaryApi.updateUserDetails,
                data : userData
            })
            // console.log("response",response)
            const { data : responseData } = response

            if(responseData.success){
                toast.success(responseData.message)
                const userData = await fetchUserDetails()
                dispatch(setUserDetails(userData.data))
            }

        } catch (error) {
            AxiosToastError(error)
        } finally{
            setLoading(false)
        }

    }
  return (
    <section className='mx-auto w-full max-w-3xl space-y-6'>
        <header className='border-b border-slate-100 pb-4'>
            <p className='text-xs font-semibold uppercase tracking-wide text-blue-700'>Account settings</p>
            <h1 className='mt-1 text-2xl font-semibold text-slate-900'>Profile</h1>
            <p className='mt-1 text-sm text-slate-600'>Manage your account details and profile image.</p>
        </header>

        {loadingUser ? (
            <PageSkeleton variant='form' label='Loading profile' />
        ) : (
        <>
        {/**profile upload and display image */}
        <div className='flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4'>
        <div className='flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-blue-700 shadow-sm'>
            {
                user.avatar ? (
                    <img 
                      alt={user.name}
                      src={user.avatar}
                      className='h-full w-full object-cover'
                    />
                ) : (
                    <FaRegUserCircle size={65}/>
                )
            }
        </div>
        <div>
            <p className='font-semibold text-slate-900'>Profile photo</p>
            <p className='mt-1 text-sm text-slate-600'>Choose an image to personalize your account.</p>
            <button type='button' onClick={()=>setProfileAvatarEdit(true)} className='mt-3 min-h-10 rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 transition hover:bg-blue-50'>Edit photo</button>
        </div>
        </div>
        
        {
            openProfileAvatarEdit && (
                <UserProfileAvatarEdit close={()=>setProfileAvatarEdit(false)}/>
            )
        }

        {/**name, mobile , email, change password */}
        <form className='grid gap-5 rounded-xl border border-slate-200 bg-white p-4 sm:p-6' onSubmit={handleSubmit}>
            <div className='grid gap-1.5'>
                <label htmlFor='profile-name' className='text-sm font-medium text-slate-700'>Name</label>
                <input
                    id='profile-name'
                    type='text'
                    placeholder='Enter your name' 
                    className='min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none transition focus:border-blue-500'
                    value={userData.name}
                    name='name'
                    onChange={handleOnChange}
                    required
                />
            </div>
            <div className='grid gap-1.5'>
                <label htmlFor='email' className='text-sm font-medium text-slate-700'>Email</label>
                <input
                    type='email'
                    id='email'
                    placeholder='Enter your email' 
                    className='min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none transition focus:border-blue-500'
                    value={userData.email}
                    name='email'
                    onChange={handleOnChange}
                    required
                />
            </div>
            <div className='grid gap-1.5'>
                <label htmlFor='mobile' className='text-sm font-medium text-slate-700'>Mobile</label>
                <input
                    type='text'
                    id='mobile'
                    placeholder='Enter your mobile' 
                    className='min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none transition focus:border-blue-500'
                    value={userData.mobile}
                    name='mobile'
                    onChange={handleOnChange}
                    required
                />
            </div>

            <button type='submit' disabled={loading} className='min-h-11 w-full rounded-lg bg-primary-200 px-4 py-2 font-semibold text-slate-900 transition hover:bg-primary-100 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:justify-self-start'>
                {
                    loading ? "Loading..." : "Submit"
                }
            </button>
        </form>
        </>
        )}
    </section>
  )
}

export default Profile
