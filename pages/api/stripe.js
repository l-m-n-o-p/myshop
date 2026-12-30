import Stripe from "stripe";
import { urlFor } from "../../lib/client";
import { serverClient as client } from "../../lib/serverClient";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecretKey?.startsWith("sk_test_")
  ? new Stripe(stripeSecretKey)
  : null;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end("Method Not Allowed");
  }

  if (!stripe) {
    return res.status(503).json({
      error: stripeSecretKey
        ? "This portfolio checkout only accepts a Stripe test secret key (sk_test_...)."
        : "Set STRIPE_SECRET_KEY in .env.local to a Stripe test secret key.",
    });
  }

  const requestedItems = req.body?.items;
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    return res.status(400).json({ error: "Your cart is empty." });
  }

  if (requestedItems.length > 20) {
    return res.status(400).json({ error: "Your cart has too many different items." });
  }

  const quantityById = new Map();
  for (const item of requestedItems) {
    const id = typeof item?._id === "string" ? item._id : "";
    const quantity = Number(item?.quantity);
    if (!id || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return res.status(400).json({ error: "A cart item has an invalid product or quantity." });
    }

    quantityById.set(id, (quantityById.get(id) || 0) + quantity);
  }

  if ([...quantityById.values()].some((quantity) => quantity > 99)) {
    return res.status(400).json({ error: "A cart item exceeds the quantity limit." });
  }

  const origin = req.headers.origin;
  if (!origin) {
    return res.status(400).json({ error: "The request origin is missing." });
  }

  try {
    const ids = [...quantityById.keys()];
    const products = await client.fetch(
      '*[_type == "product" && _id in $ids]{_id, name, price, image}',
      { ids }
    );
    const productsById = new Map(products.map((product) => [product._id, product]));

    if (productsById.size !== ids.length) {
      return res.status(400).json({
        error: "A product in your cart is no longer available. Refresh the shop and try again.",
      });
    }

    const lineItems = ids.map((id) => {
      const product = productsById.get(id);
      const price = Number(product.price);
      if (!product.name || !Number.isFinite(price) || price <= 0) {
        throw new Error("A product in the catalog has an invalid price.");
      }

      const productData = { name: product.name };
      if (product.image?.[0]) {
        productData.images = [urlFor(product.image[0]).width(512).url()];
      }

      return {
        price_data: {
          currency: "usd",
          product_data: productData,
          unit_amount: Math.round(price * 100),
        },
        quantity: quantityById.get(id),
      };
    });

    const session = await stripe.checkout.sessions.create({
      submit_type: "pay",
      mode: "payment",
      ui_mode: "embedded_page",
      allowed_payment_method_types: ["card"],
      billing_address_collection: "auto",
      line_items: lineItems,
      return_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
    });

    if (!session.client_secret) {
      throw new Error("Stripe did not return an embedded checkout session.");
    }

    return res.status(200).json({ clientSecret: session.client_secret });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      error: error.message || "Unable to create a checkout session.",
    });
  }
}
