// import React from 'react'
import { IoClose } from 'react-icons/io5'
import { Link, useNavigate } from 'react-router-dom'
import { useGlobalContext } from '../provider/GlobalProvider'
import { DisplayPriceInRupees } from '../utils/DisplayPriceInRupees'
import { FaCaretRight } from "react-icons/fa"
import { useSelector } from 'react-redux'
import AddToCartButton from './AddToCartButton'
import { pricewithDiscount } from '../utils/PriceWithDiscount'
import imageEmpty from '../assets/empty_cart.webp'
import toast from 'react-hot-toast'

const DisplayCartItem = ({ close }) => {
    const { notDiscountTotalPrice, totalPrice, totalQty, fetchCartItem, loadingCart, errorLoadingCart } = useGlobalContext()
    const cartItems = useSelector(state => state.cartItem.cart)
    const user = useSelector(state => state.user)
    const navigate = useNavigate()
// console.log("cart items ===> love",cartItems)
    const redirectToCheckoutPage = () => {
        if (user?.user_id) {
            navigate("/checkout")
            if (close) close()
            return
        }
        toast.error("Please login")
    }

    return (
        <section className='bg-neutral-900 fixed top-0 bottom-0 right-0 left-0 bg-opacity-70 z-50'>
            <div className='bg-white w-full max-w-sm min-h-screen max-h-screen ml-auto'>
                <div className='flex items-center p-4 shadow-md gap-3 justify-between'>
                    <h2 className='font-semibold'>Cart</h2>
                    <Link to={"/"} className='lg:hidden'>
                        <IoClose size={25} />
                    </Link>
                    <button onClick={close} className='hidden lg:block'>
                        <IoClose size={25} />
                    </button>
                </div>

                <div className='min-h-[75vh] lg:min-h-[80vh] h-full max-h-[calc(100vh-150px)] bg-blue-50 p-2 flex flex-col gap-4 overflow-auto'>
                    {loadingCart ? (
                        <div role='status' aria-label='Loading cart' className='space-y-4'>
                            {[0, 1, 2].map((item) => (
                                <div key={`cart-skeleton-${item}`} aria-hidden='true' className='flex animate-pulse gap-3 rounded-lg bg-white p-4'>
                                    <div className='h-16 w-16 shrink-0 rounded bg-slate-200' />
                                    <div className='flex-1 space-y-2 py-1'>
                                        <div className='h-4 w-4/5 rounded bg-slate-200' />
                                        <div className='h-3 w-1/2 rounded bg-slate-200' />
                                        <div className='h-4 w-1/4 rounded bg-slate-200' />
                                    </div>
                                </div>
                            ))}
                            <div aria-hidden='true' className='h-32 animate-pulse rounded-lg bg-white' />
                        </div>
                    ) : errorLoadingCart ? (
                        <div role='alert' className='rounded-lg bg-white px-4 py-8 text-center text-sm text-red-700'>
                            <p>Could not load your cart.</p>
                            <button type='button' onClick={fetchCartItem} className='mt-3 font-semibold underline underline-offset-2'>
                                Retry
                            </button>
                        </div>
                    ) : cartItems?.length ? (
                        <>
                            <div className='flex items-center justify-between px-4 py-2 bg-blue-100 text-blue-500 rounded-full'>
                                <p>Your total savings</p>
                                <p>{DisplayPriceInRupees(notDiscountTotalPrice - totalPrice)}</p>
                            </div>

                            <div className='bg-white rounded-lg p-4 grid gap-5'>
                                {cartItems.map((item) => (
                                    <div key={item.cartItemId} className='flex w-full gap-4'>
                                        <div className='w-16 h-16 min-h-16 min-w-16 bg-red-500 border rounded overflow-hidden'>
                                            <img
                                                src={item.product?.image?.[0]}
                                                alt={item.product?.name}
                                                className='object-cover w-full h-full'
                                            />
                                        </div>

                                        <div className='w-full max-w-sm text-xs'>
                                            <p className='text-xs text-ellipsis line-clamp-2'>{item.product?.name}</p>
                                            <p className='text-neutral-400'>{item.product?.unit}</p>
                                            <p className='font-semibold'>{DisplayPriceInRupees(pricewithDiscount(item.product?.price, item.product?.discount))}</p>
                                        </div>

                                        <div>
                                            <AddToCartButton 
                                                data={{
                                                    productId: item.product.productId,
                                                    user_id: user.user_id,
                                                    cartId: user.cartId
                                                }} 
                                                />

                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className='bg-white p-4'>
                                <h3 className='font-semibold'>Bill details</h3>
                                <div className='flex gap-4 justify-between ml-1'>
                                    <p>Items total</p>
                                    <p className='flex items-center gap-2'>
                                        <span className='line-through text-neutral-400'>{DisplayPriceInRupees(notDiscountTotalPrice)}</span>
                                        <span>{DisplayPriceInRupees(totalPrice)}</span>
                                    </p>
                                </div>
                                <div className='flex gap-4 justify-between ml-1'>
                                    <p>Quantity total</p>
                                    <p className='flex items-center gap-2'>{totalQty} item</p>
                                </div>
                                <div className='flex gap-4 justify-between ml-1'>
                                    <p>Delivery Charge</p>
                                    <p>Free</p>
                                </div>
                                <div className='font-semibold flex items-center justify-between gap-4'>
                                    <p>Grand total</p>
                                    <p>{DisplayPriceInRupees(totalPrice)}</p>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className='bg-white flex flex-col justify-center items-center h-full'>
                            <img src={imageEmpty} className='w-full h-full object-contain' />
                            <Link onClick={close} to={"/"} className='block bg-green-600 px-4 py-2 text-white rounded mt-2'>Shop Now</Link>
                        </div>
                    )}
                </div>

                {cartItems?.length > 0 && (
                    <div className='p-2'>
                        <div className='bg-green-700 text-neutral-100 px-4 font-bold text-base py-4 flex items-center gap-4 justify-between rounded'>
                            <div>{DisplayPriceInRupees(totalPrice)}</div>
                            <button onClick={redirectToCheckoutPage} className='flex items-center gap-1'>
                                Proceed <FaCaretRight />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </section>
    )
}

export default DisplayCartItem
