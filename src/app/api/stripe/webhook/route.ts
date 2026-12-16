import type Stripe from "stripe";
import { serviceDb, stripe } from "@/lib/server/payments";

/** Stripe tells us here when a payment succeeds; entries only count as paid once this arrives. */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!secret || !signature) return new Response("Not configured", { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return new Response("Bad signature", { status: 400 });
  }

  const db = serviceDb();

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object;
    if (session.payment_status !== "paid") return new Response("ok");
    const paymentIntent = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null;
    const { error } = await db
      .from("competition_entries")
      .update({ status: "paid", stripe_payment_intent: paymentIntent, paid_at: new Date().toISOString() })
      .eq("stripe_session_id", session.id)
      .neq("status", "paid");
    if (error?.code === "23505" && paymentIntent) {
      // A teammate already paid for this team: give this payment back in full.
      await stripe().refunds.create({ payment_intent: paymentIntent }, { idempotencyKey: `dup-${session.id}` });
      await db
        .from("competition_entries")
        .update({ status: "refunded", stripe_payment_intent: paymentIntent, refunded_pence: session.amount_total ?? 0, admin_note: "Refunded automatically: the team had already paid." })
        .eq("stripe_session_id", session.id);
    } else if (error) {
      console.error(error);
      return new Response("Database error", { status: 500 });
    }
  }

  if (event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
    await db.from("competition_entries").update({ status: "expired" }).eq("stripe_session_id", event.data.object.id).eq("status", "pending");
  }

  return new Response("ok");
}
