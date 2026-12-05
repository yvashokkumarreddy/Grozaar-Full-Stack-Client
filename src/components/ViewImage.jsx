import { IoClose } from 'react-icons/io5'

const ViewImage = ({url,close}) => {
  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/70 p-3 sm:p-6'>
        <div role='dialog' aria-modal='true' aria-label='Image preview' className='relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl flex-col rounded-xl bg-white p-3 shadow-xl sm:p-4'>
            <button type='button' aria-label='Close image preview' onClick={close} className='ml-auto rounded-lg p-2 text-slate-600 transition hover:bg-slate-100'>
                <IoClose size={25}/>
            </button>
            <img 
                src={url}
                alt='Preview'
                className='max-h-[calc(100dvh-6rem)] w-full object-contain'
            />
        </div>
    </div>
  )
}

export default ViewImage
