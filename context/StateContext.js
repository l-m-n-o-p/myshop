import React, {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useState,
} from "react";
import { toast } from "react-hot-toast";

const Context = createContext();

const getCartTotals = (items) => ({
  totalPrice: items.reduce(
    (total, item) => total + (Number(item.price) || 0) * item.quantity,
    0
  ),
  totalQuantities: items.reduce((total, item) => total + item.quantity, 0),
});

const readSavedCart = () => {
  try {
    const parsedCart = JSON.parse(window.localStorage.getItem("cart") || "[]");
    if (!Array.isArray(parsedCart)) return [];

    return parsedCart
      .filter(
        (item) =>
          item &&
          typeof item._id === "string" &&
          Number.isInteger(Number(item.quantity)) &&
          Number(item.quantity) > 0
      )
      .map((item) => ({ ...item, quantity: Number(item.quantity) }));
  } catch {
    return [];
  }
};

export const StateContext = ({ children }) => {
  const [showCart, setShowCart] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [totalQuantities, setTotalQuantities] = useState(0);
  const [qty, setQty] = useState(1);
  const [cartLoaded, setCartLoaded] = useState(false);

  useEffect(() => {
    const savedCart = readSavedCart();
    const totals = getCartTotals(savedCart);
    startTransition(() => {
      setCartItems(savedCart);
      setTotalPrice(totals.totalPrice);
      setTotalQuantities(totals.totalQuantities);
      setCartLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (!cartLoaded) return;
    window.localStorage.setItem("cart", JSON.stringify(cartItems));
  }, [cartItems, cartLoaded]);

  const updateCart = (nextItems) => {
    setCartItems(nextItems);
    const totals = getCartTotals(nextItems);
    setTotalPrice(totals.totalPrice);
    setTotalQuantities(totals.totalQuantities);
  };

  const onAdd = (product, quantity) => {
    const currentItems = cartLoaded ? cartItems : readSavedCart();
    const existingItem = currentItems.find((item) => item._id === product._id);
    const nextItems = existingItem
      ? currentItems.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      : [...currentItems, { ...product, quantity }];

    updateCart(nextItems);
    toast.success(`${quantity} ${product.name} added to the cart.`);
  };

  const onRemove = (product) => {
    updateCart(cartItems.filter((item) => item._id !== product._id));
  };

  const toggleCartItemQuanitity = (id, value) => {
    const item = cartItems.find((cartItem) => cartItem._id === id);
    if (!item) return;

    const nextQuantity = item.quantity + (value === "inc" ? 1 : -1);
    if (nextQuantity < 1) return;

    updateCart(
      cartItems.map((cartItem) =>
        cartItem._id === id ? { ...cartItem, quantity: nextQuantity } : cartItem
      )
    );
  };

  const incQty = () => setQty((previousQty) => previousQty + 1);
  const decQty = () => setQty((previousQty) => Math.max(1, previousQty - 1));

  return (
    <Context.Provider
      value={{
        showCart,
        setShowCart,
        cartItems,
        totalPrice,
        totalQuantities,
        qty,
        cartLoaded,
        incQty,
        decQty,
        onAdd,
        toggleCartItemQuanitity,
        onRemove,
        setCartItems,
        setTotalPrice,
        setTotalQuantities,
      }}
    >
      {children}
    </Context.Provider>
  );
};

export const useStateContext = () => useContext(Context);
