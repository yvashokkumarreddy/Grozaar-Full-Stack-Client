import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import OrderProgress from "../components/OrderProgress";
import SummaryApi from "../common/SummaryApi";
import Axios from "../utils/Axios";
import { CgProfile } from "react-icons/cg";
import { FaMapMarkerAlt, FaPhoneAlt, FaEnvelope, FaBuilding, FaGlobe } from "react-icons/fa";
import ShippingLabelModal from "../popUps/ShippingLabelModal";
import PageSkeleton from "../components/PageSkeleton";

const UserOrderDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const orderId = location.state?.order_Id;
  const userId = location.state?.user_id;

  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shippingLabel, setShippingLabel] = useState(null);
  const [openLabel, setOpenLabel] = useState(false);

  // Fetch order details
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        const res = await Axios({
          ...SummaryApi.getOrderById,
          data: { orderId, userId },
        });
        setOrderData(res.data);
      } catch (err) {
        console.error("Error fetching order:", err);
        setError("Failed to fetch order details.");
      } finally {
        setLoading(false);
      }
    };
    if (orderId && userId) {
      fetchOrder();
    } else {
      setLoading(false);
    }
  }, [orderId, userId]);

  // Fetch shipping label
  const fetchShippingLabel = async () => {
    if (!orderId) return;
    try {
      const res = await Axios.post("/order/get-label", { orderId });
      // console.log("user order res", res.data.order_details)
      if (res.data?.data) {
        setShippingLabel(res.data);
        setOpenLabel(true);
      } else {
        alert("No shipping label found for this order");
      }
    } catch (err) {
      console.error("Error fetching shipping label:", err);
      alert("Error fetching shipping label details");
    }
  };

  // if (loading) return <p className="p-6">Loading order details...</p>;
 if (loading) return <PageSkeleton variant='details' label='Loading order details' />;


  if (error) return <p role='alert' className="m-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 sm:m-6">{error}</p>;
  if (!orderData) return <p role='status' className="m-4 rounded-xl border border-slate-200 bg-white p-4 text-slate-700 sm:m-6">No order selected.</p>;

  const { order, user, product_details, shippingLabelDetails } = orderData;

  // Calculate totals
  const totals = product_details.reduce(
    (acc, item) => {
      const price = item.product?.price || item?.priceAtPurchase || 0;
      const discount = item.product?.discount || 0;
      const quantity = item.quantity || 1;
      acc.totalWithoutDiscount += price * quantity;
      acc.totalDiscount += (price * discount) / 100 * quantity;
      return acc;
    },
    { totalWithoutDiscount: 0, totalDiscount: 0 }
  );

  const finalTotal = totals.totalWithoutDiscount - totals.totalDiscount;
  const shippingCost = shippingLabelDetails
    ? 5 + shippingLabelDetails.weight * 1.5 + (shippingLabelDetails.dimensions?.length * shippingLabelDetails.dimensions?.width * shippingLabelDetails.dimensions?.height) / 5000
    : 0;
  const grandTotal = (finalTotal + shippingCost).toFixed(2);
// console.log(shippingLabel,"hgfdrszeaatdyfugihojk;")
  // ✅ Razorpay Payment
  const initiateRazorpayPayment = async () => {
    try {
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID, // 🔁 Replace this
        amount: grandTotal * 100,
        currency: "INR",
        name: "AkReddy Solutions Pvt Ltd",
        description: `Payment for Order ${order.order_Id}`,
        handler: async (response) => {
          await Axios.post("/order/update-status", {
            orderId: order.order_Id,
            paymentId: response.razorpay_payment_id,
            payment_status: "Paid",
            deliveryDate: new Date()
          });
          alert("Payment Successful ✅");
          window.location.reload();
        },
        prefill: {
          name: user?.name,
          email: user?.email,
          contact: user?.mobile,
        },
        theme: { color: "#3399cc" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error("Razorpay Error:", err);
      alert("Payment Failed ❌");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-3 sm:p-6">
      {/* Header */}
      <div className="mx-auto mb-5 w-full max-w-7xl">
        <button
          type='button'
          onClick={() => navigate("/dashboard/myorders")}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-blue-800 transition hover:bg-blue-50"
        >
          <FaArrowLeft /> Back to My Orders
        </button>
      </div>

      <div className="mx-auto grid w-full max-w-7xl min-w-0 grid-cols-1 gap-4 xl:grid-cols-3">
        {/* LEFT COLUMN */}
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 xl:col-span-2">
          {/* Order Header */}
          <div className="mb-2 flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="break-all text-xl font-bold text-slate-900 sm:text-2xl">Order {order.order_Id}</h2>
            <div className="flex flex-wrap gap-2">
            <span
              className={`px-3 py-1 text-sm font-medium rounded-full shadow-sm 
                ${
                  order.status === "Pending"
                    ? "bg-orange-100 text-orange-700"
                    : ["Confirmed", "Shipped", "Out for Delivery", "Delivered"].includes(order.status)
                    ? "bg-green-100 text-green-700"
                    : order.status === "Cancelled"
                    ? "bg-red-100 text-red-700"
                    : "bg-gray-100 text-gray-700"
                }`}
            >
              {order.status}
            </span>
              <span
                className={`px-6 py-1 text-sm rounded-full ${
                  order.paymentStatus === "Paid"
                    ? "bg-green-500 text-white"
                    : order.paymentStatus === "Pending"
                    ? "bg-red-100 text-red-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {order.paymentStatus}
              </span>
            </div>
          </div>
          <hr className="border-b border-blue-500 mb-6" />
          <div className="mb-4 flex flex-col justify-between gap-2 text-sm text-slate-600 sm:flex-row">
            <p><span className="font-semibold">Order Date: </span>{new Date(order.createdAt).toLocaleString()}</p>
            {shippingLabelDetails && <p><span className="font-semibold">Delivery Date:</span>{" "}{new Date(shippingLabelDetails.deiverydate).toLocaleDateString()}</p>}
          </div>
          <OrderProgress currentStatus={order.status} />

          {/* Products */}
          <div className="mb-2 flex justify-between px-1">
            <h3 className="text-lg font-semibold text-slate-900">Products</h3>
            {/* {shippingLabelDetails && (
              <button
                onClick={fetchShippingLabel}
                className="px-4 h-6 bg-green-700 text-white rounded-md hover:bg-green-800"
              >
                View Shipping Label
              </button>
            )} */}
          </div>
          <div className="space-y-2 rounded-xl bg-slate-50">
            {product_details.map((item, idx) => {
              const price = item.product?.price || item?.priceAtPurchase || 0;
              const discount = item.product?.discount || 0;
              const quantity = item.quantity || 1;
              const discountedPrice = price - (price * discount) / 100;
              const subtotal = discountedPrice * quantity;

              return (
                <div key={item?.productId || idx} className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex min-w-0 items-center gap-4">
                    {item.product.image[0] && <img src={item.product.image[0]} alt={item?.name} className="w-16 h-16 rounded"/>}
                    <div>
                      <p className="break-words font-semibold text-slate-900">{item.product?.name}</p>
                      <p className="text-sm text-gray-700">Price: ₹{price} | Discount: {discount}%</p>
                      <p className="text-sm text-gray-700">Qty: {quantity}</p>
                      <p className="text-sm text-gray-800">Subtotal: ₹{subtotal.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-end mt-3">
            {/* {shippingLabelDetails && (
              <button
                onClick={fetchShippingLabel}
                className="px-4 h-6 bg-green-700 text-white rounded-md hover:bg-green-800"
              >
                View Shipping Label
              </button>
            )} */}
          </div>
          <div className="mt-6 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
              
            <p>
              <span className="font-semibold">Payment Mode:</span>{" "}
              {order.paymentMode}
            </p>
            <p>
              <span className="font-semibold">
                Total (Without Discount):
              </span>{" "}
              ₹{totals.totalWithoutDiscount.toFixed(2)}
            </p>
            <p className="text-red-600">
              <span className="font-semibold">Discount:</span> -
              ₹{totals.totalDiscount.toFixed(2)}
            </p>
            <p className="text-green-600 font-bold">
              <span className="font-semibold">Subtotal:</span>+₹
              {finalTotal.toFixed(2)}
            </p>
            { order.status === "Shipped" &&(<p className="text-green-600 font-bold">
              <span className="font-semibold">Shipping:</span>+₹
              {shippingCost.toFixed(2)}
            </p>)
            }

            <p className="text-lg font-bold">
              <span className="font-semibold">Grand Total:</span> ₹
              {grandTotal}
            </p>
          </div>

          
              
          {/* Payment Section */}
          <div className="mt-6">
            {order.paymentStatus !== "Paid" && order.status === "Confirmed" && (
              <>
                {/* Existing UPI Button - Keep or Remove as needed */}
                {/* <button
                  onClick={handleOpenUPIPopup}
                  className="w-full py-3 px-4 rounded border-2 font-semibold border-green-600 text-green-600 hover:bg-green-600 hover:text-white mb-3"
                >
                  Pay via UPI (Manual)
                </button> */}

                <button
                  type='button'
                  onClick={initiateRazorpayPayment}
                  className="min-h-12 w-full rounded-lg border-2 border-orange-600 px-4 py-3 font-semibold text-orange-700 transition hover:bg-orange-600 hover:text-white"
                >
                  Pay with Razorpay
                </button>
              </>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div className="min-w-0 space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <h3 className="border-b border-slate-100 pb-3 font-bold text-slate-800">Customer, Shipping & Company Details</h3>
          {/* Customer Section */}
          <div className="flex flex-col items-center text-center gap-3 mb-6">
  <CgProfile className="h-16 w-16 rounded-full border-2 border-blue-200 bg-blue-50 p-2 text-blue-700" />

  <div>
    <p className="font-semibold text-gray-800">{user?.name || "Unknown"}</p>
    <p className="flex items-center justify-center gap-2 break-all text-sm text-gray-600">
      <FaEnvelope className="shrink-0 text-gray-500" /> {user?.email || "-"}
    </p>
    <p className="flex items-center justify-center text-sm text-gray-600 gap-2">
      <FaPhoneAlt className="text-gray-500" /> {user?.mobile || "-"}
    </p>
  </div>
</div>


          {/* Shipping Section */}
          <div className="mb-6">
            <h3 className="mb-3 text-lg font-semibold text-gray-700">Shipping Address</h3>
            <p className="flex items-start text-sm text-gray-700 gap-2">
              <FaMapMarkerAlt className="mt-1 text-gray-500" />
              <span>
                {order.shippingAddress.fullAddress},<br />
                {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode},<br />
                {order.shippingAddress.country}
              </span>
            </p>
            <p className="flex items-center text-sm text-gray-700 mt-2 gap-2">
              <FaPhoneAlt className="text-gray-500" /> {order.shippingAddress.phone}
            </p>
          </div>

          <hr className="my-4 border-slate-100" />
            <div className="mt-4">
              <h4 className="font-semibold mb-2">Map Preview</h4>
              <iframe
                title="Shipping Location"
                width="100%"
                height="200"
                frameBorder="0"
                style={{ border: 0, borderRadius: "8px" }}
                src={`https://www.google.com/maps?q=${encodeURIComponent(
                  `${order.shippingAddress.fullAddress}, ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.pincode}`
                )}&output=embed`}
                allowFullScreen
              />
            </div>
          {/* Company Section */}
          <hr className="my-4 border-slate-100" />

          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-3 underline">Company Details</h3>
            <p className="flex items-center text-sm text-gray-700 gap-2"><FaBuilding className="text-gray-500" /> Akreddy Solutions Pvt Ltd</p>
            <p className="flex items-center text-sm text-gray-600 gap-2"><FaMapMarkerAlt className="text-gray-500" /> Hyderabad, Telangana, India</p>
            <p className="flex items-center text-sm text-gray-600 gap-2"><FaEnvelope className="text-gray-500" /> support@akreddysolutions.com</p>
            <p className="flex items-center text-sm text-gray-600 gap-2"><FaPhoneAlt className="text-gray-500" /> +91 98765 43210</p>
            <p className="flex items-center text-sm text-gray-600 gap-2 mt-2"><FaGlobe className="text-gray-500" />
              <a href="https://akreddysolutions.com" target="_blank" rel='noreferrer' className="break-all text-blue-700 underline">www.akreddysolutions.com</a>
            </p>
          </div>
        </div>
      </div>

      {/* Shipping Label Modal */}
      {shippingLabel && <ShippingLabelModal isOpen={openLabel} onClose={() => setOpenLabel(false)} label={shippingLabel} product_details={product_details}/>}

      {/* UPI Payment Popup */}
    </div>
  );
};

export default UserOrderDetails;
