import { HttpError, fail, requireUser, serviceDb, siteUrl, stripe } from "@/lib/server/payments";

/** Starts a Stripe Checkout for the signed-in player's current team to enter the current season. */
export async function POST(req: Request) {
  try {
    const user = await requireUser(req);
    const db = serviceDb();

    const { data: season } = await db
      .from("seasons")
      .select("id, name, competition_name, entry_fee_pence, deposit_pence, entries_open")
      .eq("is_current", true)
      .maybeSingle();
    if (!season) throw new HttpError(409, "There's no current season to enter.");
    if (!season.entries_open) throw new HttpError(409, `Entries for ${season.name} aren't open.`);

    const { data: membership } = await db
      .from("team_memberships")
      .select("team:teams(id, name, status)")
      .eq("user_id", user.id)
      .is("ended_at", null)
      .maybeSingle();
    const team = membership?.team as unknown as { id: string; name: string; status: string } | null;
    if (!team || team.status !== "active") throw new HttpError(409, "You need to be in a team before you can enter it. Pick one on your profile.");

    const { data: paid } = await db.from("competition_entries").select("id").eq("season_id", season.id).eq("team_id", team.id).eq("status", "paid").maybeSingle();
    if (paid) throw new HttpError(409, `${team.name} has already entered ${season.name}.`);

    const base = siteUrl(req);
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      customer_email: user.email,
      line_items: [
        {
          quantity: 1,
          price_data: { currency: "gbp", unit_amount: season.entry_fee_pence, product_data: { name: `SAS Gaming ${season.name} team membership`, description: `Season membership for ${team.name}: organised fixtures, rankings, community events and admin support. Non-refundable once the season starts.` } },
        },
        {
          quantity: 1,
          price_data: { currency: "gbp", unit_amount: season.deposit_pence, product_data: { name: "Refundable participation deposit", description: "Refunded when your team completes all its regular season fixtures and follows the community rules." } },
        },
      ],
      metadata: { season_id: season.id, team_id: team.id, user_id: user.id },
      payment_intent_data: { metadata: { season_id: season.id, team_id: team.id, user_id: user.id } },
      success_url: `${base}/enter?paid=1`,
      cancel_url: `${base}/enter?cancelled=1`,
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
    });

    const { error } = await db.from("competition_entries").insert({
      season_id: season.id,
      team_id: team.id,
      entered_by: user.id,
      entry_fee_pence: season.entry_fee_pence,
      deposit_pence: season.deposit_pence,
      stripe_session_id: session.id,
    });
    if (error) throw error;

    return Response.json({ url: session.url });
  } catch (e) {
    return fail(e);
  }
}
