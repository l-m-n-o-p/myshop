import React, { useEffect, useRef, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { BsBagCheckFill } from "react-icons/bs";

import { useStateContext } from "../context/StateContext";
import { urlFor } from "../lib/client";
import {
  PENDING_ORDER_STORAGE_KEY,
  saveCompletedOrder,
} from "../lib/orderTracking";
import { runFireworks } from "../lib/utils";

const Success = () => {
  const router = useRouter();
  const {
    cartItems,
    cartLoaded,
    setCartItems,
    setTotalPrice,
    setTotalQuantities,
    setShowCart,
  } = useStateContext();
  const [verification, setVerification] = useState(null);
  const fireworksPlayed = useRef(false);
  const finalizedSessionId = useRef(null);
  const sessionId =
    typeof router.query.session_id === "string"
      ? router.query.session_id
      : null;
  const paymentState = !router.isReady
    ? "verifying"
    : !sessionId
      ? "unverified"
      : verification?.sessionId === sessionId
        ? verification.state
        : "verifying";

  useEffect(() => {
    if (!router.isReady) return;

    const currentSessionId = router.query.session_id;
    if (typeof currentSessionId !== "string") return;

    let isCurrent = true;
    const verifySession = async () => {
      try {
        const response = await fetch(
          `/api/stripe-session?session_id=${encodeURIComponent(currentSessionId)}`
        );
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);

        if (
          isCurrent &&
          data.status === "complete" &&
          data.paymentStatus === "paid" &&
          data.livemode === false &&
          data.mode === "payment"
        ) {
          setVerification({ sessionId: currentSessionId, state: "complete" });
        } else if (isCurrent) {
          setVerification({ sessionId: currentSessionId, state: "unverified" });
        }
      } catch {
        if (isCurrent) {
          setVerification({ sessionId: currentSessionId, state: "unverified" });
        }
      }
    };

    verifySession();
    return () => {
      isCurrent = false;
    };
  }, [router.isReady, router.query.session_id]);

  useEffect(() => {
    if (
      paymentState !== "complete" ||
      !cartLoaded ||
      !sessionId ||
      finalizedSessionId.current === sessionId
    ) return;

    finalizedSessionId.current = sessionId;

    let pendingItems = [];
    try {
      const pendingOrder = JSON.parse(
        window.sessionStorage.getItem(PENDING_ORDER_STORAGE_KEY) || "null"
      );
      if (Array.isArray(pendingOrder?.items)) pendingItems = pendingOrder.items;
    } catch {
      pendingItems = [];
    }
    const completedItems = pendingItems.length > 0 ? pendingItems : cartItems;

    if (sessionId && completedItems.length > 0) {
      const orderItems = completedItems.map((item) => ({
        ...item,
        _id: item._id || item.id,
        image:
          typeof item.image === "string"
            ? item.image
            : item.image?.[0]
              ? urlFor(item.image[0]).width(360).url()
              : "",
      }));
      saveCompletedOrder(sessionId, orderItems);
    }

    window.localStorage.removeItem("cart");
    window.sessionStorage.removeItem("shopziake-checkout-client-secret");
    window.sessionStorage.removeItem(PENDING_ORDER_STORAGE_KEY);
    setCartItems([]);
    setTotalPrice(0);
    setTotalQuantities(0);

    if (!fireworksPlayed.current) {
      fireworksPlayed.current = true;
      runFireworks();
    }
  }, [
    paymentState,
    cartLoaded,
    sessionId,
    cartItems,
    setCartItems,
    setTotalPrice,
    setTotalQuantities,
  ]);

  const returnToCart = async () => {
    window.sessionStorage.removeItem("shopziake-checkout-client-secret");
    window.sessionStorage.removeItem(PENDING_ORDER_STORAGE_KEY);
    await router.push("/");
    setShowCart(true);
  };

  const isComplete = paymentState === "complete";
  const isVerifying = paymentState === "verifying";

  return (
    <div className="success-wrapper">
      <Head>
        <title>{`${isComplete ? "Test payment complete" : "Checkout status"} — Shopziake`}</title>
      </Head>
      <div
        className={`success ${isComplete ? "is-complete" : isVerifying ? "is-verifying" : "is-unverified"}`}
      >
        <p className="icon" aria-hidden="true">
          {isComplete ? <BsBagCheckFill /> : "…"}
        </p>
        <p className="section-eyebrow">
          {isVerifying
            ? "VERIFYING PAYMENT · TEST MODE"
            : isComplete
              ? "PAYMENT CONFIRMED · TEST MODE"
              : "PAYMENT NOT CONFIRMED"}
        </p>
        <h2>
          {isVerifying
            ? "Verifying your test payment…"
            : isComplete
              ? "Your demo order is in."
              : "Payment not confirmed yet."}
        </h2>
        <p className="email-msg">
          {isVerifying
            ? "We’re checking the payment status with Stripe."
            : isComplete
              ? "Stripe confirmed the test payment. No real payment was collected."
              : "Your cart is still saved. Return to it to try checkout again."}
        </p>
        {isComplete ? (
          <>
            <p className="description">
              This portfolio checkout uses Stripe test mode. For questions, email
              <a className="email" href="mailto:Niktodev@protonmail.com">
                Niktodev@protonmail.com
              </a>
            </p>
            <div className="success-actions">
              <Link href="/orders" className="btn success-action">
                Track your order
              </Link>
              <Link href="/" className="btn success-action secondary-action">
                Keep shopping
              </Link>
            </div>
          </>
        ) : (
          <div className="success-actions">
            <button
              type="button"
              className="btn success-action"
              onClick={returnToCart}
              disabled={isVerifying}
            >
              Return to Cart and Retry
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Success;
