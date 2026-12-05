import { useForm } from "react-hook-form"
import Axios from '../utils/Axios'
import SummaryApi from '../common/SummaryApi'
import toast from 'react-hot-toast'
import AxiosToastError from '../utils/AxiosToastError'
import { IoClose } from "react-icons/io5";
import { useGlobalContext } from '../provider/GlobalProvider'

const EditAddressDetails = ({close, data}) => {
    const { register, handleSubmit,reset } = useForm({
        defaultValues : {
            user_id : data.user_id,
            address_line :data.address_line,
            city : data.city,
            state : data.state,
            country : data.country,
            pincode : data.pincode,
            mobile : data.mobile 
        }
    })
    const { fetchAddress } = useGlobalContext()

    const onSubmit = async(data)=>{
        try {
            const response = await Axios({
                ...SummaryApi.updateAddress,
                data : {
                    ...data,
                    address_line :data.address_line,
                    city : data.city,
                    state : data.state,
                    country : data.country,
                    pincode : data.pincode,
                    mobile : data.mobile
                }
            })

            const { data : responseData } = response
            
            if(responseData.success){
                toast.success(responseData.message)
                if(close){
                    close()
                    reset()
                    fetchAddress()
                }
            }
        } catch (error) {
            AxiosToastError(error)
        }
    }
  return (
    <section className='fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-3 sm:p-6'>
        <div role='dialog' aria-modal='true' aria-labelledby='edit-address-title' className='my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-4 shadow-xl sm:p-6'>
            <div className='flex justify-between items-center gap-4'>
                <h2 id='edit-address-title' className='font-semibold text-slate-900'>Edit Address</h2>
                <button type='button' aria-label='Close edit address dialog' onClick={close} className='rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-red-600'>
                    <IoClose  size={25}/>
                </button>
            </div>
            <form className='mt-4 grid gap-4' onSubmit={handleSubmit(onSubmit)}>
                <div className='grid gap-1'>
                    <label htmlFor='addressline'>Address Line :</label>
                    <input
                        type='text'
                        id='addressline' 
                        className='min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2'
                        {...register("address_line",{required : true})}
                    />
                </div>
                <div className='grid gap-1'>
                    <label htmlFor='city'>City :</label>
                    <input
                        type='text'
                        id='city' 
                        className='min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2'
                        {...register("city",{required : true})}
                    />
                </div>
                <div className='grid gap-1'>
                    <label htmlFor='state'>State :</label>
                    <input
                        type='text'
                        id='state' 
                        className='min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2'
                        {...register("state",{required : true})}
                    />
                </div>
                <div className='grid gap-1'>
                    <label htmlFor='pincode'>Pincode :</label>
                    <input
                        type='text'
                        id='pincode' 
                        className='min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2'
                        {...register("pincode",{required : true})}
                    />
                </div>
                <div className='grid gap-1'>
                    <label htmlFor='country'>Country :</label>
                    <input
                        type='text'
                        id='country' 
                        className='min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2'
                        {...register("country",{required : true})}
                    />
                </div>
                <div className='grid gap-1'>
                    <label htmlFor='mobile'>Mobile No. :</label>
                    <input
                        type='text'
                        id='mobile' 
                        className='min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2'
                        {...register("mobile",{required : true})}
                    />
                </div>

                <button type='submit' className='min-h-11 w-full rounded-lg bg-primary-200 py-2 font-semibold transition hover:bg-primary-100'>Submit</button>
            </form>
        </div>
    </section>
  )
}

export default EditAddressDetails

