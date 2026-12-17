"use client";

import { useCallback, useState } from "react";
import { publishLogo } from "@/lib/supabase/uploads";
import { Msg, Panel, Search, btn, btnDanger, btnGhost, confirmAction, input, matches, niceError, sb, useAction, useData, ukDateTime } from "./kit";
import { Thumbs } from "./submissions";

type Request = {
  id: string;
  user_id: string;
  team_id: string | null;
  requested_team_name: string | null;
  kind: string;
  status: string;
  note: string | null;
  review_note: string | null;
  logo_path: string | null;
  created_at: string;
  team: { name: string } | null;
  profile: { first_name: string; surname: string; display_name: string } | null;
};

export function RequestsPanel({ onChange }: { onChange?: () => void }) {
  const [status, setStatus] = useState("pending");
  const [q, setQ] = useState("");
  const load = useCallback(
    () =>
      sb()
        .from("team_requests")
        .select("id, user_id, team_id, requested_team_name, kind, status, note, review_note, logo_path, created_at, team:teams(name), profile:profiles!team_requests_user_id_fkey(first_name, surname, display_name)")
        .eq("status", status)
        .order("created_at", { ascending: status === "pending" }),
    [status],
  );
  const [rows, error, reload] = useData<Request[]>(load as never);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const act = useAction(() => {
    reload();
    onChange?.();
  });

  const review = async (r: Request, approve: boolean) => {
    const target = r.team?.name ?? `new team "${r.requested_team_name}"`;
    const who = r.profile?.display_name ?? "this player";
    const creates = !approve ? "" : r.requested_team_name
      ? ` This creates the team${r.logo_path ? " with the logo shown" : ""} and makes ${who} its manager.`
      : ` If ${target} has no manager yet, ${who} becomes its manager.`;
    if (!(await confirmAction(approve ? `Approve ${who} joining ${target}?${creates}` : `Reject ${who}'s request for ${target}?`))) return;
    act.run(async () => {
      let logoUrl: string | null = null;
      if (approve && r.requested_team_name && r.logo_path) {
        try {
          logoUrl = await publishLogo(r.logo_path);
        } catch (e) {
          return { error: { message: `The logo couldn't be published: ${niceError((e as Error).message)}` } };
        }
      }
      return sb().rpc("review_team_request", { p_request: r.id, p_approve: approve, p_note: notes[r.id]?.trim() || null, p_logo_url: logoUrl });
    }, approve ? `Approved: ${who} is now in ${target}.` : `Rejected ${who}'s request.`);
  };

  const shown = (rows ?? []).filter((r) => matches(q, r.profile?.display_name, r.profile?.first_name, r.profile?.surname, r.team?.name, r.requested_team_name));

  return (
    <Panel
      title="Team requests"
      intro="Players asking to join or move team, or to add a team that isn't listed."
      actions={
        <div className="flex flex-wrap gap-2">
          <Search value={q} onChange={setQ} placeholder="Search requests" />
          <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className={`${input} w-auto`}>
            {["pending", "approved", "rejected", "withdrawn"].map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>
      }
    >
      <Msg msg={act.msg} />
      {error && <Msg msg={{ tone: "error", text: error }} />}
      {rows && shown.length === 0 && <p className="text-sm text-white/65">No {status} requests.</p>}
      <ul className="divide-y divide-white/5">
        {shown.map((r) => (
          <li key={r.id} className="flex flex-col gap-3 py-3 lg:flex-row lg:items-center">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {r.profile?.display_name ?? "Unknown player"}{" "}
                <span className="font-normal text-white/65">({r.profile?.first_name} {r.profile?.surname})</span>
              </p>
              <p className="text-sm text-white/70">
                {r.kind === "transfer" ? "Transfer to " : "Join "}
                {r.team ? <strong>{r.team.name}</strong> : <><strong>{r.requested_team_name}</strong> <span className="rounded bg-gold-400/15 px-1.5 text-xs text-gold-400">new team</span></>}
                <span className="text-white/60"> · {ukDateTime(r.created_at)}</span>
              </p>
              {r.note && <p className="mt-1 text-sm text-white/55">“{r.note}”</p>}
              {r.requested_team_name && r.status === "pending" && (
                <div className="mt-2 flex items-center gap-3 text-sm text-white/60">
                  {r.logo_path ? <><Thumbs bucket="logo-submissions" paths={[r.logo_path]} label="team logo" /> Logo sent with the request. Reject the request if the name or logo isn&apos;t suitable.</> : "No logo sent. You can add one later in Teams."}
                </div>
              )}
              {r.review_note && <p className="mt-1 text-sm text-white/55">Admin note: {r.review_note}</p>}
            </div>
            {r.status === "pending" && (
              <div className="flex flex-wrap items-center gap-2">
                <input aria-label="Note to player (optional)" placeholder="Note (optional)" value={notes[r.id] ?? ""} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} className={`${input} w-48`} />
                <button className={btn} disabled={act.busy} onClick={() => review(r, true)}>Approve</button>
                <button className={btnDanger} disabled={act.busy} onClick={() => review(r, false)}>Reject</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

type Player = {
  id: string;
  email: string;
  first_name: string;
  surname: string;
  display_name: string;
  xbox_gamertag: string | null;
  psn_id: string | null;
  pc_id: string | null;
  role: string;
  team_id: string | null;
  team_name: string | null;
  created_at: string;
};

export function PlayersPanel({ myId }: { myId: string }) {
  const load = useCallback(() => sb().rpc("admin_players"), []);
  const [rows, error, reload] = useData<Player[]>(load as never);
  const [q, setQ] = useState("");
  const [team, setTeam] = useState("");
  const act = useAction(reload);

  const teams = [...new Set((rows ?? []).map((p) => p.team_name ?? "No team"))].sort();
  const shown = (rows ?? []).filter(
    (p) => matches(q, p.display_name, p.first_name, p.surname, p.email, p.xbox_gamertag, p.psn_id, p.pc_id) && (!team || (p.team_name ?? "No team") === team),
  );

  const setRole = async (p: Player, role: "admin" | "player") => {
    if (!(await confirmAction(role === "admin" ? `Give ${p.display_name} full admin access?` : `Remove admin access from ${p.display_name}?`))) return;
    act.run(() => sb().from("profiles").update({ role }).eq("id", p.id), role === "admin" ? `${p.display_name} is now an admin.` : `${p.display_name} is no longer an admin.`);
  };

  return (
    <Panel
      title={`Players${rows ? ` (${rows.length})` : ""}`}
      intro="Everyone with an account. Gaming IDs are typed in by players."
      actions={
        <div className="flex flex-wrap gap-2">
          <Search value={q} onChange={setQ} placeholder="Search name, email or ID" />
          <select aria-label="Team" value={team} onChange={(e) => setTeam(e.target.value)} className={`${input} w-auto`}>
            <option value="">All teams</option>
            {teams.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
      }
    >
      <Msg msg={act.msg} />
      {error && <Msg msg={{ tone: "error", text: error }} />}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-white/65">
              <th className="py-2 pr-3">Player</th>
              <th className="py-2 pr-3">Email</th>
              <th className="py-2 pr-3">Team</th>
              <th className="py-2 pr-3">Gaming IDs</th>
              <th className="py-2 pr-3">Joined</th>
              <th className="py-2">Role</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.id} className="border-b border-white/5 align-top">
                <td className="py-2.5 pr-3"><p className="font-semibold">{p.display_name}</p><p className="text-white/65">{p.first_name} {p.surname}</p></td>
                <td className="py-2.5 pr-3 text-white/70">{p.email}</td>
                <td className="py-2.5 pr-3">{p.team_name ?? <span className="text-white/60">None</span>}</td>
                <td className="py-2.5 pr-3 text-white/70">
                  {p.xbox_gamertag && <p>Xbox: {p.xbox_gamertag}</p>}
                  {p.psn_id && <p>PSN: {p.psn_id}</p>}
                  {p.pc_id && <p>PC: {p.pc_id}</p>}
                </td>
                <td className="py-2.5 pr-3 text-white/65">{new Date(p.created_at).toLocaleDateString("en-GB")}</td>
                <td className="py-2.5">
                  {p.role === "admin" ? (
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-pink-500/20 px-2 py-0.5 text-xs font-bold uppercase text-pink-300">Admin</span>
                      {p.id !== myId && <button className={btnGhost} disabled={act.busy} onClick={() => setRole(p, "player")}>Remove</button>}
                    </div>
                  ) : (
                    <button className={btnGhost} disabled={act.busy} onClick={() => setRole(p, "admin")}>Make admin</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows && shown.length === 0 && <p className="py-4 text-sm text-white/65">No players match.</p>}
      </div>
    </Panel>
  );
}
