"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/lib/supabase/useAuth";
import { Notice, buttonClass } from "./forms";

type State = {
  season: { id: string; name: string; competition_name: string; entry_fee_pence: number; deposit_pence: number; entries_open: boolean } | null;
  team: { id: string; name: string } | null;
  entry: { status: string; deposit_status: string } | null;
};

const pounds = (p: number) => `£${(p / 100).toFixed(p % 100 ? 2 : 0)}`;

export default function EnterTeam() {
  const { user, loading } = useAuth();
  const [state, setState] = useState<State | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flash] = useState(() => (typeof window === "undefined" ? null : new URLSearchParams(window.location.search)));

  useEffect(() => {
    if (!user) return;
    const sb = supabase();
    Promise.all([
      sb.from("seasons").select("id, name, competition_name, entry_fee_pence, deposit_pence, entries_open").eq("is_current", true).maybeSingle(),
      sb.from("team_memberships").select("team:teams(id, name)").eq("user_id", user.id).is("ended_at", null).maybeSingle(),
    ]).then(async ([{ data: season }, { data: m }]) => {
      const team = (m?.team as unknown as State["team"]) ?? null;
      let entry: State["entry"] = null;
      if (season && team) {
        const { data } = await sb.from("competition_entries").select("status, deposit_status").eq("season_id", season.id).eq("team_id", team.id).in("status", ["paid", "refunded"]).order("created_at", { ascending: false }).limit(1).maybeSingle();
        entry = data;
      }
      setState({ season, team, entry });
    });
  }, [user]);

  const pay = async () => {
    setBusy(true);
    setError(null);
    const { data } = await supabase().auth.getSession();
    const res = await fetch("/api/entries/checkout", { method: "POST", headers: { authorization: `Bearer ${data.session?.access_token ?? ""}` } });
    const body = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (body.url) window.location.href = body.url;
    else {
      setError(body.error ?? "Couldn't start the payment. Try again.");
      setBusy(false);
    }
  };

  if (loading) return <p className="animate-pulse text-white/65">Loading…</p>;
  if (!user)
    return (
      <div className="space-y-3">
        <p className="text-white/75">Sign in to get your team&apos;s membership. Any player in the team can pay it.</p>
        <Link href="/sign-in?next=/enter" className={`${buttonClass} inline-block`}>Sign in</Link>
      </div>
    );
  if (!state) return <p className="animate-pulse text-white/65">Checking your team…</p>;

  const { season, team, entry } = state;
  return (
    <div className="space-y-4">
      {flash?.get("paid") && <Notice tone="success">Payment received. Your membership shows as confirmed once Stripe tells us, usually within a few seconds. Refresh if it hasn&apos;t updated.</Notice>}
      {flash?.get("cancelled") && <Notice>Payment cancelled. Nothing was charged.</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
      {!season ? (
        <p className="text-white/75">There&apos;s no season open for entries right now.</p>
      ) : !team ? (
        <p className="text-white/75">You&apos;re not in a team yet. <Link href="/profile" className="text-pink-400 underline">Pick your team on your profile</Link>, then come back here.</p>
      ) : entry?.status === "paid" ? (
        <Notice tone="success">
          <strong>{team.name}</strong> is a member for {season.competition_name} {season.name}. Participation deposit: {entry.deposit_status === "held" ? "held until you complete the regular season" : entry.deposit_status}.
        </Notice>
      ) : !season.entries_open ? (
        <p className="text-white/75">Memberships for {season.competition_name} {season.name} aren&apos;t open yet. Check back soon.</p>
      ) : (
        <div className="space-y-3">
          {entry?.status === "refunded" && <Notice>An earlier payment for {team.name} was refunded, so the team isn&apos;t a member yet.</Notice>}
          <p className="text-white/80">
            Season membership for <strong>{team.name}</strong> in {season.competition_name} {season.name}: {pounds(season.entry_fee_pence)} membership fee plus {pounds(season.deposit_pence)} refundable participation deposit.
          </p>
          <button onClick={pay} disabled={busy} className={buttonClass}>{busy ? "Opening secure checkout…" : `Pay ${pounds(season.entry_fee_pence + season.deposit_pence)} with Stripe`}</button>
          <p className="text-xs text-white/65">By paying you confirm you&apos;re 18 or over and agree to the <Link href="/terms" className="underline">membership terms</Link>, including the deposit and refund rules. Card details are entered on Stripe&apos;s own page and never reach this site.</p>
        </div>
      )}
    </div>
  );
}
