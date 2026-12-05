import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Axios from "../utils/Axios";
import SummaryApi from "../common/SummaryApi";
import { useDispatch, useSelector } from "react-redux";
import { handleAddItemCart } from "../store/cartProduct";
import AxiosToastError from "../utils/AxiosToastError";
import toast from "react-hot-toast";
import { pricewithDiscount } from "../utils/PriceWithDiscount";
import { handleAddAddress } from "../store/addressSlice";
import { setOrder } from "../store/orderSlice";
import { handleAllOrders } from "../store/adminOrdersSlice";

// ✅ Context + Hook (named exports only)
export const GlobalContext = createContext(null);
export const useGlobalContext = () => useContext(GlobalContext);

const GlobalProvider = ({ children, loadingUser }) => {
  const dispatch = useDispatch();
  const [totalPrice, setTotalPrice] = useState(0);
  const [notDiscountTotalPrice, setNotDiscountTotalPrice] = useState(0);
  const [totalQty, setTotalQty] = useState(0);
  const [loadingCart, setLoadingCart] = useState(true);
  const [errorLoadingCart, setErrorLoadingCart] = useState(false);
  const [loadingAddress, setLoadingAddress] = useState(true);
  const [errorLoadingAddress, setErrorLoadingAddress] = useState(false);
  const [loadingOrder, setLoadingOrder] = useState(true);
  const [errorLoadingOrder, setErrorLoadingOrder] = useState(false);

  const cartItem = useSelector((state) => state.cartItem.cart);
  const user = useSelector((state) => state?.user);

  const fetchCartItem = useCallback(async () => {
    if (!user?.user_id) {
      setLoadingCart(false);
      return;
    }

    try {
      setLoadingCart(true);
      setErrorLoadingCart(false);
      const response = await Axios({ ...SummaryApi.getCartItem,
        data: { user_id: user.user_id },
       });
      const { data: responseData } = response;
      if (responseData.success) {
        dispatch(handleAddItemCart(responseData.data));
      } else {
        setErrorLoadingCart(true);
      }
    } catch (error) {
      setErrorLoadingCart(true);
      AxiosToastError(error);
    } finally {
      setLoadingCart(false);
    }
  }, [dispatch, user?.user_id]);

  const updateCartItem = async (cartItemId, quantity) => {
    try {
      const response = await Axios({
        ...SummaryApi.updateCartItemQty,
        data: { cartItemId: cartItemId, quantity },
      });
      const { data: responseData } = response;
      if (responseData.success) {
        fetchCartItem();
        return responseData;
      }
    } catch (error) {
      AxiosToastError(error);
      return error;
    }
  };

  const deleteCartItem = async (cartItemId) => {
    try {
      const response = await Axios({
        ...SummaryApi.deleteCartItem,
        data: { cartItemId: cartItemId },
      });
      const { data: responseData } = response;
      if (responseData.success) {
        toast.success(responseData.message);
        fetchCartItem();
      }
    } catch (error) {
      AxiosToastError(error);
    }
  };

  useEffect(() => {
    const qty = cartItem.reduce((preve, curr) => preve + curr.quantity, 0);
    setTotalQty(qty);

    const tPrice = cartItem.reduce((preve, curr) => {
      const priceAfterDiscount = pricewithDiscount(
        curr?.product?.price,
        curr?.product?.discount
      );
      return preve + priceAfterDiscount * curr.quantity;
    }, 0);
    // console.log("totalPrice",tPrice)
    setTotalPrice(tPrice);

    const notDiscountPrice = cartItem.reduce(
      (preve, curr) => preve + curr?.product?.price * curr.quantity,
      0
    );
    setNotDiscountTotalPrice(notDiscountPrice);
  }, [cartItem]);

  const handleLogoutOut = () => {
    localStorage.clear();
    dispatch(handleAddItemCart([]));
  };

  const fetchAddress = useCallback(async () => {
    if (!user?.user_id) {
      setLoadingAddress(false);
      return;
    }

    try {
      setLoadingAddress(true);
      setErrorLoadingAddress(false);
      const response = await Axios({ ...SummaryApi.getAddress });
      const { data: responseData } = response;
      if (responseData.success) {
        dispatch(handleAddAddress(responseData.data));
      } else {
        setErrorLoadingAddress(true);
      }
    } catch (error) {
      setErrorLoadingAddress(true);
      AxiosToastError(error);
    } finally {
      setLoadingAddress(false);
    }
  }, [dispatch, user?.user_id]);
  const fetchAllOrders = async () => {
  if (!user?.user_id) return;

  try {
    const response = await Axios({ ...SummaryApi.getAllOrders });
    const { data: responseData } = response;

    // console.log("All Orders API Response:", responseData);

    if (responseData.success) {
      // Check what exactly comes from backend
      let orders = [];

      if (Array.isArray(responseData.data)) {
        orders = responseData.data;   // ✅ plain array
      } else if (Array.isArray(responseData.data?.orders)) {
        orders = responseData.data.orders; // ✅ wrapped in object
      } else {
        console.warn("Unexpected orders format:", responseData.data);
      }

      dispatch(handleAllOrders(orders));
    }
  } catch (error) {
    console.error("Fetch All Orders Error:", error);
  }
};
  const fetchOrder = useCallback(async () => {
  if (!user?.user_id) {
    setLoadingOrder(false);
    return;
  }

    try {
      setLoadingOrder(true);
      setErrorLoadingOrder(false);
      const response = await Axios({ ...SummaryApi.getOrderItems,data: { user_id: user.user_id } });
      const { data: responseData } = response;
      if (responseData.success) {
        dispatch(setOrder(responseData.data));
      } else {
        setErrorLoadingOrder(true);
      }
    } catch (error) {
      setErrorLoadingOrder(true);
      AxiosToastError(error);
    } finally {
      setLoadingOrder(false);
    }
  }, [dispatch, user?.user_id]);
 
 

  useEffect(() => {
    if (!user?.user_id) {
      dispatch(handleAddItemCart([]));
      dispatch(handleAddAddress([]));
      dispatch(setOrder([]));
      setLoadingCart(false);
      setLoadingAddress(false);
      setLoadingOrder(false);
      setErrorLoadingCart(false);
      setErrorLoadingAddress(false);
      setErrorLoadingOrder(false);
      return;
    }

    fetchCartItem();
    fetchAddress();
    fetchOrder();
  }, [dispatch, fetchCartItem, fetchAddress, fetchOrder, user?.user_id]);

  return (
    <GlobalContext.Provider
      value={{
        fetchCartItem,
        updateCartItem,
        deleteCartItem,
        fetchAddress,
        fetchAllOrders,
        fetchOrder,
        loadingUser,
        loadingCart,
        errorLoadingCart,
        loadingAddress,
        errorLoadingAddress,
        loadingOrder,
        errorLoadingOrder,
        totalPrice,
        totalQty,
        notDiscountTotalPrice,
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
};

export default GlobalProvider;
