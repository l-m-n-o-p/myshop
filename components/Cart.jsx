import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  AiOutlineMinus,
  AiOutlinePlus,
  AiOutlineLeft,
  AiOutlineClose,
  AiOutlineShopping,
} from "react-icons/ai";
import { TiDeleteOutline } from "react-icons/ti";
import toast from "react-hot-toast";
import { useStateContext } from "../context/StateContext";
import { urlFor } from "../lib/client";
import { PENDING_ORDER_STORAGE_KEY } from "../lib/orderTracking";

const Cart = () => {
  const cartRef = useRef();
  const router = useRouter();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const {
    totalPrice,
    totalQuantities,
    cartItems,
    setShowCart,
    toggleCartItemQuanitity,
    onRemove,
  } = useStateContext();

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") setShowCart(false);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [setShowCart]);

  useEffect(() => {
    const scrollY = window.scrollY;
    const body = document.body;
    const root = document.documentElement;
    const previousBodyStyles = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
      overscrollBehavior: body.style.overscrollBehavior,
    };
    const previousRootStyles = {
      overflow: root.style.overflow,
      overscrollBehavior: root.style.overscrollBehavior,
    };

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    body.style.overscrollBehavior = "none";
    root.style.overflow = "hidden";
    root.style.overscrollBehavior = "none";

    return () => {
      Object.assign(body.style, previousBodyStyles);
      Object.assign(root.style, previousRootStyles);
      window.scrollTo(0, scrollY);
    };
  }, []);

  const handleCheckout = async () => {
    if (isCheckingOut || cartItems.length === 0) return;

    setIsCheckingOut(true);
    try {
      const response = await fetch("/api/stripe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cartItems.map(({ _id, quantity }) => ({ _id, quantity })),
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to create a checkout session.");
      }
      if (!data.clientSecret) {
        throw new Error("Stripe did not return an embedded checkout session.");
      }

      const pendingOrder = {
        items: cartItems.map((item) => ({
          _id: item._id,
          name: item.name,
          price: Number(item.price),
          quantity: Number(item.quantity),
          image: item.image?.[0] ? urlFor(item.image[0]).width(360).url() : "",
        })),
      };
      window.sessionStorage.setItem(
        PENDING_ORDER_STORAGE_KEY,
        JSON.stringify(pendingOrder)
      );
      window.sessionStorage.setItem(
        "shopziake-checkout-client-secret",
        data.clientSecret
      );
      setShowCart(false);
      await router.push("/checkout");
    } catch (error) {
      setIsCheckingOut(false);
      toast.error(error.message || "Unable to start checkout. Your cart is saved.");
    }
  };

  return (
    <div className="cart-wrapper" onClick={() => setShowCart(false)}>
      <aside
        className="cart-container"
        ref={cartRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="cart-header">
          <button
            type="button"
            className="cart-heading"
            onClick={() => setShowCart(false)}
          >
            <AiOutlineLeft />
            <span className="heading" id="cart-title">Your Cart</span>
            <span className="cart-num-items">({totalQuantities} items)</span>
          </button>
          <button
            type="button"
            className="cart-close"
            aria-label="Close cart"
            onClick={() => setShowCart(false)}
          >
            <AiOutlineClose />
          </button>
        </div>

        {cartItems.length < 1 && (
          <div className="empty-cart">
            <AiOutlineShopping size={150} />
            <h3>Your cart is empty</h3>
            <Link href="/">
              <button
                type="button"
                onClick={() => setShowCart(false)}
                className="btn"
              >
                Continue Shopping
              </button>
            </Link>
          </div>
        )}

        <div className="product-container">
          {cartItems.length >= 1 &&
            cartItems.map((item) => (
              <div className="product" key={item._id}>
                <img
                  src={urlFor(item?.image[0])}
                  alt={item.name}
                  className="cart-product-image"
                />
                <div className="item-desc">
                  <div className="flex top">
                    <h5>{item.name}</h5>
                    <h4>${item.price}</h4>
                  </div>
                  <div className="flex bottom">
                    <div>
                      <p className="quantity-desc">
                        <button
                          type="button"
                          className="minus"
                          aria-label={`Decrease ${item.name} quantity`}
                          onClick={() =>
                            toggleCartItemQuanitity(item._id, "dec")
                          }
                        >
                          <AiOutlineMinus />
                        </button>
                        <span className="num">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="plus"
                          aria-label={`Increase ${item.name} quantity`}
                          onClick={() =>
                            toggleCartItemQuanitity(item._id, "inc")
                          }
                        >
                          <AiOutlinePlus />
                        </button>
                      </p>
                    </div>
                    <button
                      type="button"
                      className="remove-item"
                      onClick={() => onRemove(item)}
                    >
                      <TiDeleteOutline />
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
        {cartItems.length >= 1 && (
          <div className="cart-bottom">
            <div className="total">
              <h3>Subtotal:</h3>
              <h3>${totalPrice}</h3>
            </div>
            <div className="btn-container">
              <button
                type="button"
                className="btn"
                onClick={handleCheckout}
                disabled={isCheckingOut}
              >
                {isCheckingOut ? "Preparing checkout…" : "Pay Now"}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export default Cart;
