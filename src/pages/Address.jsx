import  { useState } from 'react'
import { useSelector } from 'react-redux'
import AddAddress from '../components/AddAddress'
import { MdDelete } from "react-icons/md";
import { MdEdit } from "react-icons/md";
import EditAddressDetails from '../components/EditAddressDetails';
import Axios from '../utils/Axios';
import SummaryApi from '../common/SummaryApi';
import toast from 'react-hot-toast';
import AxiosToastError from '../utils/AxiosToastError';
import { useGlobalContext } from '../provider/GlobalProvider';
import PageSkeleton from '../components/PageSkeleton'

const Address = () => {
  const addressList = useSelector(state => state.addresses.addressList)
  const [openAddress, setOpenAddress] = useState(false)
  const [OpenEdit, setOpenEdit] = useState(false)
  const [editData, setEditData] = useState({})
  const { fetchAddress, loadingAddress, errorLoadingAddress } = useGlobalContext()

  const handleDisableAddress = async (address_id) => {
    // console.log("address_list",addressList)
    try {
      const response = await Axios({
        ...SummaryApi.disableAddress,
        data: {
          address_id: address_id
        }
      })
      if (response.data.success) {
        toast.success("Address Remove")
        if (fetchAddress) {
          fetchAddress()
        }
      }
    } catch (error) {
      AxiosToastError(error)
    }
  }

  return (
    <section className='space-y-5'>
      <header className='flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4'>
        <div>
          <p className='text-xs font-semibold uppercase tracking-wide text-blue-700'>Account settings</p>
          <h1 className='mt-1 text-2xl font-semibold text-slate-900'>Saved addresses</h1>
        </div>
        <button type='button' onClick={() => setOpenAddress(true)} className='min-h-11 rounded-lg bg-primary-200 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-primary-100'>
          Add Address
        </button>
      </header>
      {loadingAddress ? (
        <PageSkeleton variant='address-cards' label='Loading saved addresses' />
      ) : errorLoadingAddress ? (
        <div role='alert' className='rounded-xl border border-red-200 bg-red-50 px-4 py-8 text-center text-sm text-red-800'>
          <p>Could not load saved addresses.</p>
          <button type='button' onClick={fetchAddress} className='mt-3 font-semibold underline underline-offset-2'>
            Retry
          </button>
        </div>
      ) : (
      <div className='grid gap-4 sm:grid-cols-2'>
  {addressList.filter((address) => address.status).map((address) => (
    <div
      key={address.address_id}
      className='rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-200 hover:shadow-md'
    >
      {/* Top Row with Name / Address Type */}
      <div className="flex justify-between items-center mb-3">
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
          {address.type || "Address"}
        </span>

        <div className="flex gap-2">
          <button
            type='button'
            aria-label={`Edit ${address.type || 'saved'} address`}
            onClick={() => { setOpenEdit(true); setEditData(address); }}
            className='min-h-10 min-w-10 rounded-lg p-2 text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700'
          >
            <MdEdit size={18} />
          </button>
          <button
            type='button'
            aria-label={`Remove ${address.type || 'saved'} address`}
            onClick={() => handleDisableAddress(address.address_id)}
            className='min-h-10 min-w-10 rounded-lg p-2 text-slate-600 transition hover:bg-red-50 hover:text-red-700'
          >
            <MdDelete size={18} />
          </button>
        </div>
      </div>

      {/* Labeled Content */}
      <div className="break-words text-sm leading-6 text-slate-700">
        <p><span className="font-semibold">Address:</span> {address.address_line}</p>
        <p><span className="font-semibold">City:</span> {address.city}</p>
        <p><span className="font-semibold">State:</span> {address.state}</p>
        <p><span className="font-semibold">Country:</span> {address.country}</p>
        <p><span className="font-semibold">Pincode:</span> {address.pincode}</p>
      </div>

      {/* Footer */}
      <p className='mt-2 text-sm text-slate-500'>
        <span className="font-semibold text-gray-600">Mobile:</span> 📞 {address.mobile}
      </p>
    </div>
  ))}

  {addressList.filter((address) => address.status).length === 0 && (
    <div className='col-span-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center'>
      <p className='font-semibold text-slate-800'>No saved addresses yet</p>
      <p className='mt-1 text-sm text-slate-600'>Add an address to make future orders easier.</p>
    </div>
  )}
</div>
)}



      {
        openAddress && (
          <AddAddress close={() => setOpenAddress(false)} />
        )
      }

      {
        OpenEdit && (
          <EditAddressDetails data={editData} close={() => setOpenEdit(false)} />
        )
      }
    </section>
  )
}

export default Address
