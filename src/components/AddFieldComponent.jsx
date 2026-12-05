import { IoClose } from "react-icons/io5";

const AddFieldComponent = ({close,value,onChange,submit}) => {
  return (
   <section className='fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/70 p-3 sm:p-6'>
        <div role='dialog' aria-modal='true' aria-labelledby='add-field-title' className='w-full max-w-md rounded-xl bg-white p-4 shadow-xl sm:p-6'>
            <div className='flex items-center justify-between gap-3'>
                <h1 id='add-field-title' className='font-semibold text-slate-900'>Add Field</h1>
                <button type='button' aria-label='Close add field dialog' onClick={close} className='rounded-lg p-2 text-slate-600 transition hover:bg-slate-100'>
                    <IoClose size={25}/>
                </button>
            </div>
            <input
                 id='additional-field-name'
                 aria-label='Field name'
                 className='my-3 min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500'
                 placeholder='Enter field name'
                 value={value}
                 onChange={onChange}
            />
            <button
                type='button'
                onClick={submit}
                className='mx-auto block min-h-11 w-fit rounded-lg bg-primary-200 px-4 py-2 font-semibold transition hover:bg-primary-100'
            >Add Field</button>
        </div> 
   </section>
  )
}

export default AddFieldComponent
