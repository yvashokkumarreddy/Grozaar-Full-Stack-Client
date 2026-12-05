import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { IoClose, IoMenu } from 'react-icons/io5'
import UserMenu from '../components/UserMenu'

const Dashboard = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const menuButtonRef = useRef(null)
  const mobileMenuRef = useRef(null)
  const location = useLocation()

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!mobileMenuOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    mobileMenuRef.current?.querySelector('a, button')?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false)
        menuButtonRef.current?.focus()
        return
      }

      if (event.key !== 'Tab' || !mobileMenuRef.current) return

      const focusableElements = mobileMenuRef.current.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault()
        lastElement?.focus()
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault()
        firstElement?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileMenuOpen])

  const closeMobileMenu = () => {
    setMobileMenuOpen(false)
    menuButtonRef.current?.focus()
  }

  return (
    <section className='min-h-[70vh] bg-slate-50'>
      <div className='mx-auto w-full max-w-[1600px] px-3 py-4 sm:px-5 lg:px-8'>
        <div className='mb-3 flex items-center justify-between lg:hidden'>
          <h1 className='text-lg font-semibold text-slate-900'>My Account</h1>
          <button
            ref={menuButtonRef}
            type='button'
            aria-label='Open account navigation'
            aria-expanded={mobileMenuOpen}
            aria-controls='account-mobile-navigation'
            onClick={() => setMobileMenuOpen(true)}
            className='inline-flex min-h-11 items-center gap-2 rounded-lg border border-blue-100 bg-white px-3 text-sm font-semibold text-blue-800 shadow-sm transition hover:bg-blue-50'
          >
            <IoMenu aria-hidden='true' size={20} />
            Menu
          </button>
        </div>

        <div className='grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[17rem,minmax(0,1fr)] lg:gap-6'>
          <aside className='sticky top-20 hidden max-h-[calc(100vh-6rem)] self-start overflow-y-auto rounded-2xl border border-blue-100 bg-white p-3 shadow-sm lg:block'>
            <h2 className='border-b border-slate-100 px-3 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500'>
              My Account
            </h2>
            <UserMenu />
          </aside>

          <main className='min-h-[65vh] min-w-0 rounded-2xl border border-blue-100 bg-white p-3 shadow-sm sm:p-5 lg:p-6'>
            <Outlet />
          </main>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className='fixed inset-0 z-[60] lg:hidden'>
          <button
            type='button'
            tabIndex={-1}
            aria-label='Close account navigation'
            onClick={closeMobileMenu}
            className='absolute inset-0 h-full w-full cursor-default bg-slate-950/45'
          />
          <aside
            id='account-mobile-navigation'
            ref={mobileMenuRef}
            role='dialog'
            aria-modal='true'
            aria-labelledby='account-mobile-navigation-title'
            className='relative z-10 flex h-full w-[min(21rem,calc(100%-2.5rem))] flex-col overflow-y-auto bg-white p-4 shadow-2xl'
          >
            <div className='mb-3 flex items-center justify-between border-b border-slate-100 pb-3'>
              <h2 id='account-mobile-navigation-title' className='font-semibold text-slate-900'>
                My Account
              </h2>
              <button
                type='button'
                aria-label='Close account navigation'
                onClick={closeMobileMenu}
                className='rounded-lg p-2 text-slate-600 transition hover:bg-slate-100'
              >
                <IoClose aria-hidden='true' size={22} />
              </button>
            </div>
            <UserMenu close={closeMobileMenu} />
          </aside>
        </div>
      )}
    </section>
  )
}

export default Dashboard
