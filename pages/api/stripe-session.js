import Stripe from "stripe";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecretKey?.startsWith("sk_test_")
  ? new Stripe(stripeSecretKey)
  : null;

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).end("Method Not Allowed");
  }

  if (!stripe) {
    return res.status(503).json({ error: "Stripe test mode is not configured." });
  }

  const sessionId = req.query.session_id;
  if (typeof sessionId !== "string" || !sessionId.startsWith("cs_test_")) {
    return res.status(400).json({ error: "A valid test checkout session is required." });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return res.status(200).json({
      status: session.status,
      paymentStatus: session.payment_status,
      livemode: session.livemode,
      mode: session.mode,
    });
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      error: "We could not verify this checkout session.",
    });
  }
}
