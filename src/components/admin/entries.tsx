"use client";

import { useCallback, useState } from "react";
import { L, Msg, Panel, Search, btn, btnDanger, btnGhost, confirmAction, input, matches, sb, ukDateTime, useAction, useData, type Season, type Team } from "./kit";

type Entry = {
  id: string;
  team_id: string;
  status: "pending" | "paid" | "expired" | "refunded";
  entry_fee_pence: number;
  deposit_pence: number;
  deposit_status: "held" | "refunded" | "forfeited";
  paid_at: string | null;
  refunded_pence: number;
  admin_note: string | null;
  created_at: string;
  payer: { display_name: string } | null;
};

const pounds = (p: number) => `£${(p / 100).toFixed(p % 100 ? 2 : 0)}`;

type SeasonMoney = Season & { competition_name: string; entry_fee_pence: number; deposit_pence: number; entries_open: boolean };

export function EntriesPanel({ seasons, teams, reloadSeasons }: { seasons: Season[]; teams: Team[]; reloadSeasons: () => void }) {
  const season = (seasons.find((s) => s.is_current) ?? seasons[0]) as SeasonMoney | undefined;
  const load = useCallback(
    () => sb().from("competition_entries").select("*, payer:profiles!competition_entries_entered_by_fkey(display_name)").eq("season_id", season?.id ?? "").order("created_at", { ascending: false }),
    [season?.id],
  );
  const [rows, error, reload] = useData<Entry[]>(load as never);
  const act = useAction(() => {
    reload();
    reloadSeasons();
  });
  const [q, setQ] = useState("");
  const [show, setShow] = useState("paid");
  const [fees, setFees] = useState<{ fee: string; deposit: string } | null>(null);

  if (!season) return null;
  const name = (id: string) => teams.find((t) => t.id === id)?.name ?? "Unknown team";
  const shown = (rows ?? []).filter((e) => (!show || e.status === show) && matches(q, name(e.team_id), e.payer?.display_name));
  const paid = (rows ?? []).filter((e) => e.status === "paid");
  const collected = paid.reduce((n, e) => n + e.entry_fee_pence + e.deposit_pence - e.refunded_pence, 0);
  const held = paid.filter((e) => e.deposit_status === "held").length;
  const paidTeams = new Set(paid.map((e) => e.team_id));
  // Active teams with no paid entry this season. Rows are newest first, so find() gives each team's latest attempt.
  const unpaid = teams
    .filter((t) => t.status === "active" && !paidTeams.has(t.id) && matches(q, t.name))
    .map((t) => ({ team: t, last: (rows ?? []).find((e) => e.team_id === t.id) }));
  const lastAttempt = (e: Entry | undefined) =>
    !e ? "No payment started" : e.status === "pending" ? `Checkout started ${ukDateTime(e.created_at)}` : e.status === "expired" ? `Abandoned checkout ${ukDateTime(e.created_at)}` : "Earlier payment refunded";

  const refund = async (e: Entry, kind: "deposit" | "full") => {
    const team = name(e.team_id);
    const amount = kind === "deposit" ? e.deposit_pence : e.entry_fee_pence + e.deposit_pence - e.refunded_pence;
    const text =
      kind === "deposit"
        ? `${team} completed all its regular season games? This refunds the ${pounds(amount)} deposit to their card through Stripe. It can't be undone.`
        : `${team} dropped out before the season started? This refunds ${pounds(amount)} in full through Stripe and removes their entry. It can't be undone.`;
    if (!(await confirmAction(text))) return;
    await act.run(async () => {
      const { data } = await sb().auth.getSession();
      const res = await fetch("/api/admin/entries", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${data.session?.access_token ?? ""}` },
        body: JSON.stringify({ entryId: e.id, kind }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      return { error: res.ok ? null : { message: body.error ?? "Refund failed." } };
    }, `Refunded ${pounds(amount)} to ${team}.`);
  };

  const forfeit = async (e: Entry) => {
    if (!(await confirmAction(`${name(e.team_id)} didn't complete its regular season games? Their ${pounds(e.deposit_pence)} deposit is kept.`))) return;
    act.run(() => sb().from("competition_entries").update({ deposit_status: "forfeited", admin_note: "Did not complete regular season games" }).eq("id", e.id), "Deposit marked as kept.");
  };

  const toggleOpen = async () => {
    const open = !season.entries_open;
    if (!(await confirmAction(open ? `Open paid entries for ${season.name}? Players can pay straight away.` : `Close entries for ${season.name}?`))) return;
    act.run(() => sb().from("seasons").update({ entries_open: open }).eq("id", season.id), open ? "Entries are open." : "Entries are closed.");
  };

  const saveFees = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!fees) return;
    const fee = Math.round(Number(fees.fee) * 100);
    const deposit = Math.round(Number(fees.deposit) * 100);
    if (await act.run(() => sb().from("seasons").update({ entry_fee_pence: fee, deposit_pence: deposit }).eq("id", season.id), "Prices saved. New entries use them; existing ones keep what they paid.")) setFees(null);
  };

  return (
    <Panel
      title="Paid entries"
      intro={`${season.competition_name} ${season.name}. Payments are confirmed by Stripe, not by this page.`}
      actions={
        <div className="flex flex-wrap gap-2">
          <Search value={q} onChange={setQ} placeholder="Search teams" />
          <select aria-label="Show" value={show} onChange={(e) => setShow(e.target.value)} className={`${input} w-auto`}>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
            <option value="refunded">Refunded</option>
            <option value="pending">Checkout started</option>
            <option value="expired">Abandoned</option>
            <option value="">All</option>
          </select>
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {[
          ["Teams entered", String(paid.length)],
          ["Collected (after refunds)", pounds(collected)],
          ["Teams not paid", rows ? String(teams.filter((t) => t.status === "active" && !paidTeams.has(t.id)).length) : "…"],
          ["Deposits held", String(held)],
          ["Entries", season.entries_open ? "Open" : "Closed"],
        ].map(([k, v]) => (
          <div key={k} className="rounded border border-white/10 p-3">
            <p className="font-display text-2xl font-extrabold">{v}</p>
            <p className="text-xs uppercase tracking-wider text-white/55">{k}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <button className={season.entries_open ? btnDanger : btn} disabled={act.busy} onClick={toggleOpen}>{season.entries_open ? "Close entries" : "Open entries"}</button>
        {fees ? (
          <form onSubmit={saveFees} className="flex flex-wrap items-end gap-2">
            <L label="Entry fee £"><input type="number" min={0} step={0.01} required value={fees.fee} onChange={(e) => setFees({ ...fees, fee: e.target.value })} className={`${input} w-24`} /></L>
            <L label="Deposit £"><input type="number" min={0} step={0.01} required value={fees.deposit} onChange={(e) => setFees({ ...fees, deposit: e.target.value })} className={`${input} w-24`} /></L>
            <button className={btn} disabled={act.busy}>Save</button>
            <button type="button" className={btnGhost} onClick={() => setFees(null)}>Cancel</button>
          </form>
        ) : (
          <p className="text-sm text-white/70">
            Entry {pounds(season.entry_fee_pence)} + deposit {pounds(season.deposit_pence)} per team{" "}
            <button className={btnGhost} onClick={() => setFees({ fee: String(season.entry_fee_pence / 100), deposit: String(season.deposit_pence / 100) })}>Change</button>
          </p>
        )}
      </div>
      <Msg msg={act.msg} />
      {error && <Msg msg={{ tone: "error", text: error }} />}
      {show === "unpaid" ? (
        <>
          <ul className="divide-y divide-white/5 text-sm">
            {(rows ? unpaid : []).map(({ team, last }) => (
              <li key={team.id} className="flex flex-wrap items-center gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{team.name}</p>
                  <p className="text-white/55">{lastAttempt(last)}</p>
                </div>
                <span className="rounded bg-rose-400/15 px-2 py-0.5 text-xs font-semibold uppercase text-rose-300">Not paid</span>
              </li>
            ))}
          </ul>
          {rows && unpaid.length === 0 && <p className="text-sm text-white/65">Every active team has paid.</p>}
        </>
      ) : (
        <>
          <ul className="divide-y divide-white/5 text-sm">
            {shown.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{name(e.team_id)}</p>
                  <p className="text-white/55">
                    Paid by {e.payer?.display_name ?? "unknown"} · {e.paid_at ? ukDateTime(e.paid_at) : `started ${ukDateTime(e.created_at)}`}
                    {e.refunded_pence > 0 && ` · ${pounds(e.refunded_pence)} refunded`}
                    {e.admin_note && ` · ${e.admin_note}`}
                  </p>
                </div>
                {e.status === "paid" && (
                  <>
                    <span className={`rounded px-2 py-0.5 text-xs font-semibold uppercase ${e.deposit_status === "held" ? "bg-gold-400/15 text-gold-400" : e.deposit_status === "refunded" ? "bg-emerald-400/15 text-emerald-300" : "bg-rose-400/15 text-rose-300"}`}>
                      Deposit {e.deposit_status === "forfeited" ? "kept" : e.deposit_status}
                    </span>
                    {e.deposit_status === "held" && (
                      <>
                        <button className={btnGhost} disabled={act.busy} onClick={() => refund(e, "deposit")}>Completed: refund deposit</button>
                        <button className={btnGhost} disabled={act.busy} onClick={() => forfeit(e)}>Didn&apos;t complete: keep deposit</button>
                        <button className={btnDanger} disabled={act.busy} onClick={() => refund(e, "full")}>Dropped out before start: full refund</button>
                      </>
                    )}
                  </>
                )}
                {e.status !== "paid" && <span className="rounded bg-white/10 px-2 py-0.5 text-xs font-semibold uppercase text-white/70">{e.status === "pending" ? "Checkout started" : e.status === "expired" ? "Abandoned" : "Refunded"}</span>}
              </li>
            ))}
          </ul>
          {rows && shown.length === 0 && <p className="text-sm text-white/65">No entries here yet.</p>}
        </>
      )}
    </Panel>
  );
}
