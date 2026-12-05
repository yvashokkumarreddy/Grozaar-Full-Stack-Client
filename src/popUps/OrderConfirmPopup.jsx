import { useState } from "react";

const ConfirmPopup = ({ order, user, productDetails, onClose, onConfirm }) => {
  const [deliveryDate, setDeliveryDate] = useState("");

  // ✅ Calculate product total
  const calculateProductTotal = () => {
    if (!Array.isArray(productDetails) || productDetails.length === 0) return 0;

    const totalWithoutDiscount = productDetails.reduce(
      (sum, item) => sum + (item.product?.price || 0) * (item.quantity || 1),
      0
    );

    const totalDiscount = productDetails.reduce(
      (sum, item) =>
        sum +
        (((item.product?.price || 0) * (item.product?.discount || 0)) / 100) *
          (item.quantity || 1),
      0
    );

    return totalWithoutDiscount - totalDiscount;
  };

  const handleConfirm = () => {
    if (!deliveryDate) {
      alert("⚠ Please select a delivery date before confirming the order.");
      return;
    }
    onConfirm(deliveryDate); // pass selected delivery date back
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6">
      <div role='dialog' aria-modal='true' aria-labelledby='confirm-order-title' className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-4 shadow-xl sm:p-6">
        <h2 id='confirm-order-title' className="mb-4 text-lg font-bold text-slate-900">Confirm Order</h2>

        {/* ✅ Order Summary */}
        <div className="mb-4">
          <p>
            <span className="font-semibold">Order ID:</span> {order.order_Id}
          </p>
          <p>
            <span className="font-semibold">Customer:</span>{" "}
            {user?.name || "Unknown"}
          </p>
          <p>
            <span className="font-semibold">Total Amount:</span> ₹
            {calculateProductTotal().toFixed(2)}
          </p>
        </div>

        {/* ✅ Products */}
        <div className="mb-4 border p-2 rounded space-y-2">
          <h3 className="font-semibold">Products:</h3>
          {Array.isArray(productDetails) && productDetails.length > 0 ? (
            productDetails.map((item, idx) => (
              <div key={idx} className="text-sm border-b pb-2 last:border-b-0">
                <p className="font-medium">{item.product?.name}</p>
                <p className="text-gray-600">
                  Price: ₹{item.product?.price} | Qty: {item.quantity} | Discount:{" "}
                  {item.product?.discount || 0}%
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-500">No products found.</p>
          )}
        </div>

        {/* ✅ Delivery Date Picker */}
        <div className="mb-4">
          <label htmlFor='delivery-date' className="mb-1 block text-sm font-medium">
            Select Delivery Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            id='delivery-date'
            required
            value={deliveryDate}
            onChange={(e) => setDeliveryDate(e.target.value)}
            className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2"
            min={new Date().toISOString().split("T")[0]} // today or later
          />
        </div>

        {/* ✅ Action Buttons */}
        <div className="mt-4 flex justify-end gap-3">
          <button
            type='button'
            onClick={onClose}
            className="min-h-11 rounded-lg bg-slate-100 px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-200"
          >
            Cancel
          </button>
          <button
            type='button'
            onClick={handleConfirm}
            className="min-h-11 rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white transition hover:bg-emerald-800"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmPopup;
