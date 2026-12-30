import React, { useMemo, useSyncExternalStore } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import {
  EmbeddedCheckout,
  EmbeddedCheckoutProvider,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useStateContext } from "../context/StateContext";
import { PENDING_ORDER_STORAGE_KEY } from "../lib/orderTracking";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_KEY;
const stripePromise = publishableKey?.startsWith("pk_test_")
  ? loadStripe(publishableKey)
  : null;
const clientSecretKey = "shopziake-checkout-client-secret";
const subscribeToCheckoutSecret = () => () => {};
const getCheckoutSecret = () =>
  typeof window === "undefined"
    ? null
    : window.sessionStorage.getItem(clientSecretKey);
const getServerCheckoutSecret = () => "loading";

const Checkout = () => {
  const router = useRouter();
  const { setShowCart } = useStateContext();
  const clientSecret = useSyncExternalStore(
    subscribeToCheckoutSecret,
    getCheckoutSecret,
    getServerCheckoutSecret
  );

  const options = useMemo(
    () => ({ fetchClientSecret: async () => clientSecret }),
    [clientSecret]
  );

  const returnToCart = async () => {
    window.sessionStorage.removeItem(clientSecretKey);
    window.sessionStorage.removeItem(PENDING_ORDER_STORAGE_KEY);
    await router.push("/");
    setShowCart(true);
  };

  let checkoutContent;
  if (!publishableKey?.startsWith("pk_test_")) {
    checkoutContent = (
      <div className="checkout-message" role="alert">
        <h2>Test checkout is not configured</h2>
        <p>Add your Stripe test publishable key to NEXT_PUBLIC_STRIPE_KEY in .env.local.</p>
      </div>
    );
  } else if (clientSecret === "loading") {
    checkoutContent = <p className="checkout-loading">Loading checkout…</p>;
  } else if (!clientSecret) {
    checkoutContent = (
      <div className="checkout-message" role="alert">
        <h2>Start a fresh checkout</h2>
        <p>Your cart is still saved. Return to it to try checkout again.</p>
        <button type="button" className="checkout-back-link" onClick={returnToCart}>
          Return to cart <span aria-hidden="true">↗</span>
        </button>
      </div>
    );
  } else {
    checkoutContent = (
      <EmbeddedCheckoutProvider stripe={stripePromise} options={options}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    );
  }

  return (
    <section className="checkout-page">
      <Head>
        <title>Test checkout — Shopziake</title>
      </Head>
      <div className="checkout-heading">
        <div>
          <p className="section-eyebrow">PORTFOLIO DEMO · STRIPE TEST MODE</p>
          <h1>Checkout</h1>
          <p className="checkout-intro">Your payment form stays right here in the shop.</p>
        </div>
        <button type="button" className="checkout-back-link" onClick={returnToCart}>
          ← Back to cart
        </button>
      </div>
      <div className="checkout-demo-note" role="note">
        <span className="checkout-demo-dot" aria-hidden="true" />
        <div>
          <strong>Portfolio demo · Stripe test mode</strong>
          <p>No real payment will be collected. If checkout is canceled or a test payment fails, your cart stays saved so you can retry.</p>
        </div>
      </div>
      <div className="checkout-card">{checkoutContent}</div>
      <p className="checkout-footnote">Use Stripe test details only. Never enter a real card here.</p>
    </section>
  );
};

export default Checkout;
