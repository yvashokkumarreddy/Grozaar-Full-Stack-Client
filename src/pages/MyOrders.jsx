import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import NoData from '../components/NoData'
import { FiEye } from "react-icons/fi";
import PageSkeleton from '../components/PageSkeleton'
import { useGlobalContext } from '../provider/GlobalProvider'
import PaginationControls from '../components/PaginationControls'

const MyOrders = () => {
  const orders = useSelector(state => state.orders.order)
  const navigate = useNavigate()
  const { fetchOrder, loadingOrder, errorLoadingOrder } = useGlobalContext()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const orderList = Array.isArray(orders) ? orders : []
  const pageCount = Math.max(1, Math.ceil(orderList.length / pageSize))
  const paginatedOrders = orderList.slice((page - 1) * pageSize, page * pageSize)

  useEffect(() => {
    setPage((currentPage) => Math.min(currentPage, pageCount))
  }, [pageCount])

  if (loadingOrder) {
    return (
      <section className='space-y-5'>
        <header className='border-b border-slate-100 pb-4'>
          <p className='text-xs font-semibold uppercase tracking-wide text-blue-700'>Purchases</p>
          <h1 className='mt-1 text-2xl font-semibold text-slate-900'>My Orders</h1>
        </header>
        <PageSkeleton variant='order-list' label='Loading your orders' />
      </section>
    )
  }

  if (errorLoadingOrder) {
    return (
      <section className='space-y-5'>
        <header className='border-b border-slate-100 pb-4'>
          <p className='text-xs font-semibold uppercase tracking-wide text-blue-700'>Purchases</p>
          <h1 className='mt-1 text-2xl font-semibold text-slate-900'>My Orders</h1>
        </header>
        <div role='alert' className='rounded-xl border border-red-200 bg-red-50 px-4 py-8 text-center text-sm text-red-800'>
          <p>Could not load your orders.</p>
          <button type='button' onClick={fetchOrder} className='mt-3 font-semibold underline underline-offset-2'>
            Retry
          </button>
        </div>
      </section>
    )
  }

  if (!orderList.length) {
    return (
      <section className='space-y-5'>
        <header className='border-b border-slate-100 pb-4'>
          <p className='text-xs font-semibold uppercase tracking-wide text-blue-700'>Purchases</p>
          <h1 className='mt-1 text-2xl font-semibold text-slate-900'>My Orders</h1>
        </header>
        <NoData />
      </section>
    )
  }

  return (
    <section className="min-w-0 space-y-5">
      <header className='border-b border-slate-100 pb-4'>
        <p className='text-xs font-semibold uppercase tracking-wide text-blue-700'>Purchases</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">My Orders</h1>
        <p className='mt-1 text-sm text-slate-600'>Track your orders and view their details.</p>
      </header>

      {/* ✅ Desktop Table */}
      <div className="hidden max-w-full overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm md:block" tabIndex={0} aria-label='My orders table; scroll horizontally to view all columns'>
        <table className="min-w-[950px] border-collapse text-sm text-left">
          <thead className="bg-blue-50 text-slate-700">
            <tr>
              <th className="p-3 border">Order No</th>
              <th className="p-3 border">Items</th>
              <th className="p-3 border">Delivery Address</th>
              <th className="p-3 border">Total</th>
              <th className="p-3 border">Status</th>
              <th className="p-3 border">Placed On</th>
              <th className="p-3 border">Action</th>
            </tr>
          </thead>
          <tbody>
            {paginatedOrders.map((order, index) => (
              <tr key={order.orderId + index} className="border-t border-slate-100 transition hover:bg-blue-50">
                <td className="border-r border-slate-100 p-3 font-medium text-slate-900">{order.orderId}</td>
                <td className="border-r border-slate-100 p-3">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 mb-1">
                      <img
                        src={item.product_details.image[0]}
                        alt={item.product_details.name}
                        className="w-10 h-10 object-cover rounded"
                      />
                      <span>{item.product_details.name} × {item.quantity}</span>
                    </div>
                  ))}
                </td>
                <td className="border-r border-slate-100 p-3 text-xs">
                  {order.delivery_address ? (
                    <>
                      <p>{order.delivery_address.address_line}</p>
                      <p>{order.delivery_address.city}, {order.delivery_address.state}</p>
                      <p>{order.delivery_address.country} - {order.delivery_address.pincode}</p>
                    </>
                  ) : "N/A"}
                </td>
                <td className="border-r border-slate-100 p-3 font-semibold">₹{order.totalAmt}</td>
                <td className="border-r border-slate-100 p-3">
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      order.status === "Delivered"
                        ? "bg-green-100 text-green-700"
                        : order.status === "Shipped"
                        ? "bg-blue-100 text-blue-700"
                        : order.status === "Confirmed"
                        ? "bg-yellow-100 text-yellow-700"
                        : order.status === "Pending"
                        ? "bg-gray-100 text-gray-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {order.status}
                  </span>
                </td>
                <td className="border-r border-slate-100 p-3">
                  {new Date(order.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  })}
                </td>
                <td className="border-r border-slate-100 p-3">
                  <button
                    type='button'
                    aria-label={`View order ${order.orderId}`}
                    onClick={() =>
                      navigate("/user-order-details", {
                        state: { order_Id: order.orderId, user_id: order.user_id, len: orderList.length }
                      })
                    }
                    className="rounded-lg p-2 text-xl text-blue-700 transition hover:bg-blue-50 hover:text-blue-900"
                  >
                    <FiEye />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ✅ Mobile Cards */}
      <div className="grid gap-4 md:hidden">
        {paginatedOrders.map((order, index) => (
          <article key={order.orderId + index} className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <h2 className="font-semibold">Order #{order.orderId}</h2>
              <button
                type='button'
                aria-label={`View order ${order.orderId}`}
                onClick={() =>
                  navigate("/user-order-details", {
                    state: { order_Id: order.orderId, user_id: order.user_id, len: orderList.length }
                  })
                }
                className="rounded-lg p-2 text-xl text-blue-700 transition hover:bg-blue-50 hover:text-blue-900"
              >
                <FiEye />
              </button>
            </div>

            {/* Items */}
            <div className="mb-2">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 mb-1">
                  <img
                    src={item.product_details.image[0]}
                    alt={item.product_details.name}
                    className="w-10 h-10 object-cover rounded"
                  />
                  <span className="text-sm">{item.product_details.name} × {item.quantity}</span>
                </div>
              ))}
            </div>

            {/* Delivery */}
            <div className="text-xs text-gray-600 mb-2">
              {order.delivery_address ? (
                <>
                  <p>{order.delivery_address.address_line}</p>
                  <p>{order.delivery_address.city}, {order.delivery_address.state}</p>
                  <p>{order.delivery_address.country} - {order.delivery_address.pincode}</p>
                </>
              ) : "N/A"}
            </div>

            {/* Footer */}
            <div className="flex justify-between items-center text-sm">
              <span className="font-semibold">₹{order.totalAmt}</span>
              <span
                className={`px-2 py-1 rounded text-xs font-medium ${
                  order.status === "Delivered"
                    ? "bg-green-100 text-green-700"
                    : order.status === "Shipped"
                    ? "bg-blue-100 text-blue-700"
                    : order.status === "Confirmed"
                    ? "bg-yellow-100 text-yellow-700"
                    : order.status === "Pending"
                    ? "bg-gray-100 text-gray-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {order.status}
              </span>
              <span className="text-xs text-gray-500">
                {new Date(order.createdAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}
              </span>
            </div>
          </article>
        ))}
      </div>
      <div className='rounded-xl bg-slate-100 px-3 py-2 dark:bg-slate-900'>
        <PaginationControls
          label='Orders'
          page={page}
          pageCount={pageCount}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size)
            setPage(1)
          }}
        />
      </div>
    </section>
  )
}

export default MyOrders
