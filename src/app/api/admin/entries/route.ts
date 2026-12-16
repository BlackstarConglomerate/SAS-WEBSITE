import { HttpError, fail, requireAdmin, serviceDb, stripe } from "@/lib/server/payments";

/**
 * Admin refunds through Stripe.
 * kind "deposit": the team completed its regular season games, so the deposit goes back.
 * kind "full": the team dropped out before the season started, so everything goes back.
 */
export async function POST(req: Request) {
  try {
    const admin = await requireAdmin(req);
    const { entryId, kind } = (await req.json()) as { entryId?: string; kind?: string };
    if (!entryId || (kind !== "deposit" && kind !== "full")) throw new HttpError(400, "Choose an entry and a refund type.");

    const db = serviceDb();
    const { data: entry } = await db.from("competition_entries").select("*").eq("id", entryId).maybeSingle();
    if (!entry) throw new HttpError(404, "That entry doesn't exist.");
    if (entry.status !== "paid" || !entry.stripe_payment_intent) throw new HttpError(409, "Only paid entries can be refunded.");

    const owed = kind === "deposit" ? entry.deposit_pence : entry.entry_fee_pence + entry.deposit_pence - entry.refunded_pence;
    if (kind === "deposit" && entry.deposit_status !== "held") throw new HttpError(409, `The deposit is already ${entry.deposit_status}.`);
    if (owed <= 0) throw new HttpError(409, "Nothing left to refund.");

    await stripe().refunds.create(
      { payment_intent: entry.stripe_payment_intent, amount: owed, metadata: { entry_id: entry.id, kind, admin_id: admin.id } },
      { idempotencyKey: `${kind}-${entry.id}` },
    );

    const update =
      kind === "deposit"
        ? { deposit_status: "refunded", refunded_pence: entry.refunded_pence + owed }
        : { status: "refunded", deposit_status: "refunded", refunded_pence: entry.refunded_pence + owed };
    const { error } = await db.from("competition_entries").update(update).eq("id", entry.id);
    if (error) throw error;

    return Response.json({ refunded: owed });
  } catch (e) {
    return fail(e);
  }
}
