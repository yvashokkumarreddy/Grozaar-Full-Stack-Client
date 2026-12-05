import { IoClose } from "react-icons/io5";

const CofirmBox = ({cancel,confirm,close}) => {
  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/60 p-4'>
      <div role='dialog' aria-modal='true' aria-labelledby='confirm-delete-title' className='w-full max-w-md rounded-xl bg-white p-5 shadow-xl'>
           <div className='flex justify-between items-center gap-3'>
                <h1 id='confirm-delete-title' className='font-semibold text-slate-900'>Permanent Delete</h1>
                <button type='button' aria-label='Close delete confirmation' onClick={close} className='rounded-lg p-2 text-slate-600 transition hover:bg-slate-100'>
                    <IoClose size={25} />
                </button>
           </div>
           <p className='my-4'>Are you sure permanent delete ?</p>
           <div className='ml-auto flex w-fit flex-wrap items-center gap-3'>
                <button type='button' onClick={cancel} className='min-h-10 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50'>Cancel</button>
                <button type='button' onClick={confirm} className='min-h-10 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800'>Confirm</button>
           </div>
      </div>
    </div>
  )
}

export default CofirmBox
