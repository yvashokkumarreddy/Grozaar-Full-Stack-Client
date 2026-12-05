import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Axios from "../utils/Axios";
import SummaryApi from "../common/SummaryApi";
import { FiEye } from "react-icons/fi";
import NoData from "../components/NoData";
import PageSkeleton from "../components/PageSkeleton";
import PaginationControls from "../components/PaginationControls";

export default function AllOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const navigate = useNavigate();
  const userId = useSelector((state) => state.user.user_id);
  const pageCount = Math.max(1, Math.ceil(orders.length / pageSize));
  const paginatedOrders = orders.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    setPage((currentPage) => Math.min(currentPage, pageCount));
  }, [pageCount]);

  const fetchOrders = useCallback(async () => {
    if (!userId) {
      setOrders([]);
      setUsersMap({});
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await Axios({ ...SummaryApi.getAllOrders });
      const ordersData = response.data.orders || [];
      setOrders(ordersData);

      if (!ordersData.length) return;

      const userResponses = await Promise.all(
        ordersData.map(async (ord) => {
          try {
            const res = await Axios({
              ...SummaryApi.userDetailsById,
              data: { user_id: ord.user_id },
            });
            const userName = res.data.data[0]?.name || "Unknown";
            return { userId: ord.user_id, name: userName };
          } catch {
            return { userId: ord.user_id, name: "Unknown" };
          }
        })
      );

      const map = {};
      userResponses.forEach((u) => {
        map[u.userId] = u.name;
      });
      setUsersMap(map);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  if (loading) return <PageSkeleton variant='table' label='Loading orders' />;
  if (error) return (
    <div role='alert' className='rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800'>
      <p>{error}</p>
      <button type='button' onClick={fetchOrders} className='mt-2 font-semibold underline underline-offset-2'>Retry</button>
    </div>
  );
  if (!orders.length) return (
    <section className='space-y-5'>
      <header className='border-b border-slate-100 pb-4'>
        <p className='text-xs font-semibold uppercase tracking-wide text-blue-700'>Operations</p>
        <h1 className='mt-1 text-2xl font-semibold text-slate-900'>All Orders</h1>
      </header>
      <NoData />
    </section>
  );

  return (
    <section className="min-w-0 space-y-5">
      <header className='border-b border-slate-100 pb-4'>
        <p className='text-xs font-semibold uppercase tracking-wide text-blue-700'>Operations</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">All Orders</h1>
        <p className='mt-1 text-sm text-slate-600'>Review customer orders and open an order to manage its status.</p>
      </header>
      <div className="max-w-full overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm" tabIndex={0} aria-label='All orders table; scroll horizontally to view all columns'>
        <table className="min-w-[900px] w-full border-collapse text-left text-sm">
          <thead className="bg-blue-50 text-slate-700">
            <tr>
              <th className="p-5 border">Order ID</th>
              <th className="p-3 border">Customer</th>
              <th className="p-1 border">Items</th>
              <th className="p-3 border">Total</th>
              <th className="p-3 border">Payment</th>
              <th className="p-3 border">Status</th>
              <th className="p-2 border">Date</th>
              <th className="p-3 border">Action</th>
            </tr>
          </thead>
          <tbody>
            {paginatedOrders.map((order) => (
              <tr key={order.order_Id} className="border-t border-slate-100 transition hover:bg-blue-50">
                <td className="border-r border-slate-100 p-3 font-medium text-slate-900">{order.order_Id}</td>
                <td className="border-r border-slate-100 p-3">
                  {usersMap[order.user_id] || "Unknown User"} <br />
                  <span className="text-xs text-gray-500">
                    {order.shippingAddress?.phone}
                  </span>
                </td>
                <td className="border-r border-slate-100 p-3">
                  {order.orderItems?.map((item) => (
                    <div key={item.productId} className="flex items-center gap-2 mb-1">
                      <img
                        src={item.product_details?.image?.[0]}
                        alt={item.product_details?.name}
                        className="w-8 h-8 rounded object-cover"
                      />
                      <span className="text-sm">
                        {item.product_details?.name} × {item.quantity}
                      </span>
                    </div>
                  ))}
                </td>
                <td className="border-r border-slate-100 p-3 font-semibold">
                  ₹{order.totalAmount?.toLocaleString()}
                </td>
                <td className="border-r border-slate-100 p-3">
                  <div>
                    <span
                      className={`px-1 py-1 ml-1 rounded text-xs font-medium ${
                        order.paymentStatus === "Paid"
                          ? "bg-green-100 text-green-700"
                          : order.paymentStatus === "Pending"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                  </div>
                </td>
                <td className="border-r border-slate-100 p-3">
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      order.status === "Delivered"
                        ? "bg-green-100 text-green-700"
                        : order.status === "Shipped"
                        ? "bg-blue-100 text-blue-700"
                        : order.status === "Processing"
                        ? "bg-yellow-100 text-yellow-700"
                        : order.status === "Cancelled"
                        ? "bg-red-100 text-red-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {order.status}
                  </span>
                </td>
                <td className="border-r border-slate-100 p-3">
                {order.paymentMode}{" "}
                  {new Date(order.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  })}
                </td>
                <td className="border-r border-slate-100 p-3">
                  <button
                    type='button'
                    aria-label={`View order ${order.order_Id}`}
                    className="rounded-lg p-2 text-xl text-blue-700 transition hover:bg-blue-50 hover:text-blue-900"
                    onClick={() =>
                      navigate("/order-details", { state: { order_Id: order.order_Id, user_id: order.user_id } })
                    }
                  >
                    <FiEye />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className='rounded-xl bg-slate-100 px-3 py-2 dark:bg-slate-900'>
        <PaginationControls
          label='Orders'
          page={page}
          pageCount={pageCount}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      </div>
    </section>
  );
}
