"use client";

import { useCallback, useState } from "react";
import {
  L, Msg, Panel, Search, SeasonSelect, TeamSelect, btn, btnDanger, btnGhost, confirmAction, fromLocalInput, input, matches as hit, sb, toLocalInput, ukDateTime, useAction, useData, useDivisions,
  type Season, type Team,
} from "./kit";

type Match = {
  id: string;
  season_id: string;
  division_id: string | null;
  competition: string;
  home_team_id: string;
  away_team_id: string;
  kickoff_at: string;
  status: "scheduled" | "played" | "postponed" | "cancelled";
  home_score: number | null;
  away_score: number | null;
  published: boolean;
  correction_reason: string | null;
};

const blank = { division_id: "", competition: "League", home_team_id: "", away_team_id: "", kickoff_at: "" };

export function FixturesPanel({ seasons, teams, onChange }: { seasons: Season[]; teams: Team[]; onChange?: () => void }) {
  const [seasonId, setSeasonId] = useState((seasons.find((s) => s.is_current) ?? seasons[0])?.id ?? "");
  const [divisions] = useDivisions(seasonId);
  const load = useCallback(() => sb().from("matches").select("*").eq("season_id", seasonId).order("kickoff_at"), [seasonId]);
  const [rows, error, reload] = useData<Match[]>(load);
  const act = useAction(() => {
    reload();
    onChange?.();
  });
  const [form, setForm] = useState(blank);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [division, setDivision] = useState("");
  const [editing, setEditing] = useState<Match | null>(null);

  const name = (id: string) => teams.find((t) => t.id === id)?.name ?? "Unknown team";
  const divName = (id: string | null) => divisions?.find((d) => d.id === id)?.name;

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await act.run(
      () =>
        sb().from("matches").insert({
          season_id: seasonId,
          division_id: form.division_id || null,
          competition: form.competition.trim() || "League",
          home_team_id: form.home_team_id,
          away_team_id: form.away_team_id,
          kickoff_at: fromLocalInput(form.kickoff_at),
          published: true,
        }),
      `Fixture added: ${name(form.home_team_id)} v ${name(form.away_team_id)}.`,
    );
    if (ok) setForm({ ...blank, division_id: form.division_id, competition: form.competition, kickoff_at: form.kickoff_at });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const original = rows?.find((m) => m.id === editing.id);
    const correcting =
      original?.status === "played" && original.published &&
      (original.home_score !== editing.home_score || original.away_score !== editing.away_score || original.status !== editing.status);
    if (correcting && (!editing.correction_reason?.trim() || editing.correction_reason === original?.correction_reason)) {
      act.run(async () => ({ error: { message: "This result is already published. Give a new reason for the correction." } }), "");
      return;
    }
    const played = editing.status === "played";
    const ok = await act.run(
      () =>
        sb().from("matches").update({
          division_id: editing.division_id || null,
          competition: editing.competition.trim() || "League",
          home_team_id: editing.home_team_id,
          away_team_id: editing.away_team_id,
          kickoff_at: editing.kickoff_at,
          status: editing.status,
          home_score: played ? editing.home_score : null,
          away_score: played ? editing.away_score : null,
          published: editing.published,
          correction_reason: editing.correction_reason?.trim() || null,
        }).eq("id", editing.id),
      played ? "Result saved. The table and leaderboards update on their own." : "Fixture saved.",
    );
    if (ok) setEditing(null);
  };

  const remove = async (m: Match) => {
    if (!(await confirmAction(`Delete ${name(m.home_team_id)} v ${name(m.away_team_id)} for good? To keep a record, set it to Cancelled instead.`))) return;
    act.run(() => sb().from("matches").delete().eq("id", m.id), "Fixture deleted.");
  };

  const shown = (rows ?? []).filter(
    (m) => (!status || m.status === status) && (!division || m.division_id === division) && hit(q, name(m.home_team_id), name(m.away_team_id), m.competition),
  );

  return (
    <Panel
      title="Fixtures and results"
      intro="Add fixtures, then enter the score once a match is played. Only published matches show on the site. Times are your computer's local time."
      actions={<SeasonSelect seasons={seasons} value={seasonId} onChange={setSeasonId} />}
    >
      <form onSubmit={add} className="grid gap-3 rounded border border-white/10 p-3 md:grid-cols-3 lg:grid-cols-[1fr_1fr_1.3fr_1.3fr_1.2fr_auto] lg:items-end">
        <L label="Division">
          <select value={form.division_id} onChange={(e) => setForm({ ...form, division_id: e.target.value })} className={input}>
            <option value="">None (cup or friendly)</option>
            {divisions?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </L>
        <L label="Competition"><input required value={form.competition} onChange={(e) => setForm({ ...form, competition: e.target.value })} className={input} placeholder="League, SAS Cup…" /></L>
        <L label="Home"><TeamSelect teams={teams} value={form.home_team_id} onChange={(v) => setForm({ ...form, home_team_id: v })} label="Home team" exclude={form.away_team_id} /></L>
        <L label="Away"><TeamSelect teams={teams} value={form.away_team_id} onChange={(v) => setForm({ ...form, away_team_id: v })} label="Away team" exclude={form.home_team_id} /></L>
        <L label="Kick-off"><input type="datetime-local" required value={form.kickoff_at} onChange={(e) => setForm({ ...form, kickoff_at: e.target.value })} className={input} /></L>
        <button className={btn} disabled={act.busy}>Add fixture</button>
      </form>
      <Msg msg={act.msg} />
      {error && <Msg msg={{ tone: "error", text: error }} />}
      <div className="flex flex-wrap gap-2">
        <Search value={q} onChange={setQ} placeholder="Search team or competition" />
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className={`${input} w-auto`}>
          <option value="">All statuses</option>
          {["scheduled", "played", "postponed", "cancelled"].map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
        </select>
        <select aria-label="Division" value={division} onChange={(e) => setDivision(e.target.value)} className={`${input} w-auto`}>
          <option value="">All divisions</option>
          {divisions?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>
      <ul className="divide-y divide-white/5">
        {shown.map((m) =>
          editing?.id === m.id ? (
            <li key={m.id} className="py-3">
              <form onSubmit={save} className="grid gap-3 rounded border border-pink-500/50 p-3 md:grid-cols-4">
                <L label="Home"><TeamSelect teams={teams} value={editing.home_team_id} onChange={(v) => setEditing({ ...editing, home_team_id: v })} label="Home team" exclude={editing.away_team_id} /></L>
                <L label="Away"><TeamSelect teams={teams} value={editing.away_team_id} onChange={(v) => setEditing({ ...editing, away_team_id: v })} label="Away team" exclude={editing.home_team_id} /></L>
                <L label="Kick-off"><input type="datetime-local" required value={toLocalInput(editing.kickoff_at)} onChange={(e) => e.target.value && setEditing({ ...editing, kickoff_at: fromLocalInput(e.target.value) })} className={input} /></L>
                <L label="Status">
                  <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as Match["status"] })} className={input}>
                    <option value="scheduled">Scheduled</option>
                    <option value="played">Played</option>
                    <option value="postponed">Postponed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </L>
                {editing.status === "played" && (
                  <>
                    <L label={`${name(editing.home_team_id)} score`}><input type="number" min={0} max={99} required value={editing.home_score ?? ""} onChange={(e) => setEditing({ ...editing, home_score: e.target.value === "" ? null : Number(e.target.value) })} className={input} /></L>
                    <L label={`${name(editing.away_team_id)} score`}><input type="number" min={0} max={99} required value={editing.away_score ?? ""} onChange={(e) => setEditing({ ...editing, away_score: e.target.value === "" ? null : Number(e.target.value) })} className={input} /></L>
                  </>
                )}
                <L label="Division">
                  <select value={editing.division_id ?? ""} onChange={(e) => setEditing({ ...editing, division_id: e.target.value || null })} className={input}>
                    <option value="">None (cup or friendly)</option>
                    {divisions?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </L>
                <L label="Competition"><input required value={editing.competition} onChange={(e) => setEditing({ ...editing, competition: e.target.value })} className={input} /></L>
                <L label="Correction reason" className="md:col-span-3"><input value={editing.correction_reason ?? ""} onChange={(e) => setEditing({ ...editing, correction_reason: e.target.value })} className={input} placeholder="Needed when changing a published result" /></L>
                <label className="flex items-center gap-2 self-end pb-2 text-sm">
                  <input type="checkbox" checked={editing.published} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} className="h-4 w-4 accent-pink-500" />
                  Published on the site
                </label>
                <div className="flex gap-2 md:col-span-4">
                  <button className={btn} disabled={act.busy}>Save</button>
                  <button type="button" className={btnGhost} onClick={() => setEditing(null)}>Cancel</button>
                </div>
              </form>
            </li>
          ) : (
            <li key={m.id} className="flex flex-wrap items-center gap-3 py-2.5 text-sm">
              <span className="w-36 shrink-0 text-white/60">{ukDateTime(m.kickoff_at)}</span>
              <span className="min-w-0 flex-1">
                <strong>{name(m.home_team_id)}</strong>{" "}
                {m.status === "played" ? <span className="font-display rounded bg-navy-800 px-2 font-bold">{m.home_score} - {m.away_score}</span> : <span className="text-white/60">v</span>}{" "}
                <strong>{name(m.away_team_id)}</strong>
                <span className="text-white/60"> · {divName(m.division_id) ?? m.competition}</span>
              </span>
              <span className={`rounded px-2 py-0.5 text-xs font-semibold uppercase ${m.status === "played" ? "bg-emerald-400/15 text-emerald-300" : m.status === "scheduled" ? "bg-white/10 text-white/70" : "bg-gold-400/15 text-gold-400"}`}>{m.status}</span>
              {!m.published && <span className="rounded bg-rose-400/15 px-2 py-0.5 text-xs font-semibold uppercase text-rose-300">Hidden</span>}
              <button className={btnGhost} onClick={() => setEditing({ ...m, correction_reason: m.correction_reason })}>{m.status === "scheduled" ? "Enter result / edit" : "Edit"}</button>
              <button className={btnDanger} disabled={act.busy} onClick={() => remove(m)}>Delete</button>
            </li>
          ),
        )}
      </ul>
      {rows && shown.length === 0 && <p className="text-sm text-white/65">No fixtures match.</p>}
    </Panel>
  );
}

type Stat = {
  id: string;
  season_id: string;
  player_name: string;
  team_id: string | null;
  position: string | null;
  appearances: number;
  goals: number;
  assists: number;
  clean_sheets: number;
  possession_won: number;
  possession_lost: number;
  avg_rating: number | null;
  published: boolean;
  correction_reason: string | null;
  points: number;
  motm: number;
  from_matches: boolean;
};

const statLabels = { appearances: "Apps", goals: "Goals", assists: "Assists", clean_sheets: "CS", possession_won: "Poss won", possession_lost: "Poss lost" };

const blankStat = { player_name: "", team_id: "", position: "", appearances: 0, goals: 0, assists: 0, clean_sheets: 0, possession_won: 0, possession_lost: 0, avg_rating: "" as string | number };

export function StatsPanel({ seasons, teams }: { seasons: Season[]; teams: Team[] }) {
  const [seasonId, setSeasonId] = useState((seasons.find((s) => s.is_current) ?? seasons[0])?.id ?? "");
  const load = useCallback(() => sb().from("player_stats").select("*").eq("season_id", seasonId).order("points", { ascending: false }).order("goals", { ascending: false }), [seasonId]);
  const [rows, error, reload] = useData<Stat[]>(load);
  const act = useAction(reload);
  const [form, setForm] = useState(blankStat);
  const [editing, setEditing] = useState<Stat | null>(null);
  const [q, setQ] = useState("");

  const name = (id: string | null) => teams.find((t) => t.id === id)?.name ?? "No team";
  const num = (v: string) => (v === "" ? 0 : Math.max(0, Number(v)));

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await act.run(
      () =>
        sb().from("player_stats").insert({
          season_id: seasonId,
          player_name: form.player_name.trim(),
          team_id: form.team_id || null,
          position: form.position.trim().toUpperCase() || null,
          appearances: form.appearances,
          goals: form.goals,
          assists: form.assists,
          clean_sheets: form.clean_sheets,
          possession_won: form.possession_won,
          possession_lost: form.possession_lost,
          avg_rating: form.avg_rating === "" ? null : Number(form.avg_rating),
          published: true,
        }),
      `Added ${form.player_name}.`,
    );
    if (ok) setForm(blankStat);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const ok = await act.run(
      () =>
        sb().from("player_stats").update({
          player_name: editing.player_name.trim(),
          team_id: editing.team_id || null,
          position: editing.position?.trim().toUpperCase() || null,
          appearances: editing.appearances,
          goals: editing.goals,
          assists: editing.assists,
          clean_sheets: editing.clean_sheets,
          possession_won: editing.possession_won,
          possession_lost: editing.possession_lost,
          avg_rating: editing.avg_rating,
          published: editing.published,
          correction_reason: editing.correction_reason?.trim() || null,
        }).eq("id", editing.id),
      `Saved ${editing.player_name}.`,
    );
    if (ok) setEditing(null);
  };

  const shown = (rows ?? []).filter((s) => hit(q, s.player_name, name(s.team_id)));
  const cell = "px-1.5 py-1";
  const numIn = `${input} w-16 px-1.5`;

  return (
    <Panel
      title="Player stats"
      intro="Season totals for the leaderboards. Players marked 'from fixtures' are worked out automatically from approved player stats; editing them by hand is overwritten the next time their stats are approved, so correct a single fixture (including possession won and lost) under Player stats to approve instead. Use the player's gamertag as their name so it matches their profile."
      actions={<div className="flex gap-2"><Search value={q} onChange={setQ} placeholder="Search players" /><SeasonSelect seasons={seasons} value={seasonId} onChange={setSeasonId} /></div>}
    >
      <form onSubmit={add} className="grid gap-2 rounded border border-white/10 p-3 sm:grid-cols-4 lg:grid-cols-[1.5fr_1.5fr_70px_repeat(7,70px)_auto] lg:items-end">
        <L label="Player"><input required value={form.player_name} onChange={(e) => setForm({ ...form, player_name: e.target.value })} className={input} maxLength={40} /></L>
        <L label="Team">
          <select value={form.team_id} onChange={(e) => setForm({ ...form, team_id: e.target.value })} className={input}>
            <option value="">No team</option>
            {teams.filter((t) => t.status === "active").map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </L>
        <L label="Pos"><input value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} className={input} maxLength={4} placeholder="ST" /></L>
        <L label="Apps"><input type="number" min={0} value={form.appearances} onChange={(e) => setForm({ ...form, appearances: num(e.target.value) })} className={input} /></L>
        <L label="Goals"><input type="number" min={0} value={form.goals} onChange={(e) => setForm({ ...form, goals: num(e.target.value) })} className={input} /></L>
        <L label="Assists"><input type="number" min={0} value={form.assists} onChange={(e) => setForm({ ...form, assists: num(e.target.value) })} className={input} /></L>
        <L label="CS"><input type="number" min={0} value={form.clean_sheets} onChange={(e) => setForm({ ...form, clean_sheets: num(e.target.value) })} className={input} /></L>
        <L label="Poss won"><input type="number" min={0} value={form.possession_won} onChange={(e) => setForm({ ...form, possession_won: num(e.target.value) })} className={input} /></L>
        <L label="Poss lost"><input type="number" min={0} value={form.possession_lost} onChange={(e) => setForm({ ...form, possession_lost: num(e.target.value) })} className={input} /></L>
        <L label="Rating"><input type="number" min={0} max={10} step={0.1} value={form.avg_rating} onChange={(e) => setForm({ ...form, avg_rating: e.target.value })} className={input} /></L>
        <button className={btn} disabled={act.busy}>Add</button>
      </form>
      <Msg msg={act.msg} />
      {error && <Msg msg={{ tone: "error", text: error }} />}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-white/65">
              <th className={cell}>Player</th><th className={cell}>Team</th><th className={cell}>Pos</th><th className={cell}>Apps</th><th className={cell}>Goals</th><th className={cell}>Assists</th><th className={cell}>CS</th><th className={cell}>Poss won</th><th className={cell}>Poss lost</th><th className={cell}>Rating</th><th className={cell}>MOTM</th><th className={cell}>Points</th><th className={cell}>Shown</th><th className={cell} />
            </tr>
          </thead>
          <tbody>
            {shown.map((s) =>
              editing?.id === s.id ? (
                <tr key={s.id} className="border-b border-pink-500/40 bg-pink-500/5">
                  <td className={cell} colSpan={14}>
                    <form onSubmit={save} className="flex flex-wrap items-end gap-2 py-1">
                      <L label="Player"><input required value={editing.player_name} onChange={(e) => setEditing({ ...editing, player_name: e.target.value })} className={`${input} w-40`} /></L>
                      <L label="Team">
                        <select value={editing.team_id ?? ""} onChange={(e) => setEditing({ ...editing, team_id: e.target.value || null })} className={`${input} w-44`}>
                          <option value="">No team</option>
                          {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                      </L>
                      <L label="Pos"><input value={editing.position ?? ""} onChange={(e) => setEditing({ ...editing, position: e.target.value })} className={numIn} /></L>
                      {(["appearances", "goals", "assists", "clean_sheets", "possession_won", "possession_lost"] as const).map((k) => (
                        <L key={k} label={statLabels[k]}><input type="number" min={0} value={editing[k]} onChange={(e) => setEditing({ ...editing, [k]: num(e.target.value) })} className={numIn} /></L>
                      ))}
                      <L label="Rating"><input type="number" min={0} max={10} step={0.1} value={editing.avg_rating ?? ""} onChange={(e) => setEditing({ ...editing, avg_rating: e.target.value === "" ? null : Number(e.target.value) })} className={numIn} /></L>
                      <L label="Reason for change"><input value={editing.correction_reason ?? ""} onChange={(e) => setEditing({ ...editing, correction_reason: e.target.value })} className={`${input} w-48`} placeholder="Optional" /></L>
                      <label className="flex items-center gap-1.5 pb-2 text-xs"><input type="checkbox" checked={editing.published} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} className="accent-pink-500" /> Shown</label>
                      <button className={btn} disabled={act.busy}>Save</button>
                      <button type="button" className={btnGhost} onClick={() => setEditing(null)}>Cancel</button>
                    </form>
                  </td>
                </tr>
              ) : (
                <tr key={s.id} className="border-b border-white/5">
                  <td className={`${cell} font-semibold`}>{s.player_name}{s.from_matches && <span className="ml-1.5 rounded bg-white/10 px-1 text-[10px] font-normal uppercase text-white/60">from fixtures</span>}</td>
                  <td className={`${cell} text-white/70`}>{name(s.team_id)}</td>
                  <td className={cell}>{s.position ?? "-"}</td>
                  <td className={cell}>{s.appearances}</td>
                  <td className={cell}>{s.goals}</td>
                  <td className={cell}>{s.assists}</td>
                  <td className={cell}>{s.clean_sheets}</td>
                  <td className={cell}>{s.possession_won ?? 0}</td>
                  <td className={cell}>{s.possession_lost ?? 0}</td>
                  <td className={cell}>{s.avg_rating ?? "-"}</td>
                  <td className={cell}>{s.motm}</td>
                  <td className={`${cell} font-bold text-pink-300`}>{s.points}</td>
                  <td className={cell}>{s.published ? "Yes" : <span className="text-rose-300">Hidden</span>}</td>
                  <td className={`${cell} whitespace-nowrap text-right`}>
                    <button className={btnGhost} onClick={() => setEditing(s)}>Edit</button>{" "}
                    <button className={btnDanger} disabled={act.busy} onClick={() => confirmAction(`Delete ${s.player_name}'s stats for this season?`).then((ok) => ok && act.run(() => sb().from("player_stats").delete().eq("id", s.id), `Deleted ${s.player_name}'s stats.`))}>Delete</button>
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
        {rows && shown.length === 0 && <p className="py-4 text-sm text-white/65">No player stats yet.</p>}
      </div>
    </Panel>
  );
}

type Audit = { id: number; actor_id: string | null; table_name: string; record_id: string | null; action: string; old_values: Record<string, unknown> | null; new_values: Record<string, unknown> | null; reason: string | null; created_at: string; actor: { display_name: string } | null };

const tableLabels: Record<string, string> = {
  matches: "Fixture",
  player_stats: "Player stats",
  teams: "Team",
  seasons: "Season",
  divisions: "Division",
  division_teams: "Division team",
  points_adjustments: "Points adjustment",
  profiles: "Player role",
  team_requests: "Team request",
  team_memberships: "Team membership",
  competition_entries: "Paid entry",
  scoring_rules: "Points rules",
  stat_submissions: "Player stats submission",
  stat_lines: "Player match stats",
  result_submissions: "Submitted result",
  logo_requests: "Logo request",
};

const skip = new Set(["updated_at", "created_at", "id"]);
function changes(a: Audit) {
  if (a.action !== "update" || !a.old_values || !a.new_values) return null;
  return Object.keys(a.new_values)
    .filter((k) => !skip.has(k) && JSON.stringify(a.old_values![k]) !== JSON.stringify(a.new_values![k]))
    .map((k) => `${k.replace(/_/g, " ")}: ${String(a.old_values![k] ?? "empty")} → ${String(a.new_values![k] ?? "empty")}`);
}

export function AuditPanel() {
  const [table, setTable] = useState("");
  const load = useCallback(() => {
    let q = sb().from("audit_log").select("*, actor:profiles!audit_log_actor_id_fkey(display_name)").order("created_at", { ascending: false }).limit(200);
    if (table) q = q.eq("table_name", table);
    return q;
  }, [table]);
  const [rows, error] = useData<Audit[]>(load as never);
  const [q, setQ] = useState("");
  const shown = (rows ?? []).filter((a) => hit(q, a.actor?.display_name, a.reason, JSON.stringify(a.new_values ?? a.old_values)));

  return (
    <Panel
      title="Audit history"
      intro="Every change to results, stats, teams, seasons, team requests and admin roles. Latest 200 shown."
      actions={
        <div className="flex flex-wrap gap-2">
          <Search value={q} onChange={setQ} placeholder="Search changes" />
          <select aria-label="Type" value={table} onChange={(e) => setTable(e.target.value)} className={`${input} w-auto`}>
            <option value="">Everything</option>
            {Object.entries(tableLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      }
    >
      {error && <Msg msg={{ tone: "error", text: error }} />}
      <ul className="divide-y divide-white/5 text-sm">
        {shown.map((a) => {
          const diff = changes(a);
          const v = a.new_values ?? a.old_values ?? {};
          const label = (v.name ?? v.player_name ?? v.display_name ?? v.requested_team_name ?? "") as string;
          return (
            <li key={a.id} className="py-2.5">
              <p>
                <span className="text-white/65">{ukDateTime(a.created_at)}</span>{" · "}
                <strong>{a.actor?.display_name ?? "System"}</strong>{" "}
                <span className={a.action === "delete" ? "text-rose-300" : a.action === "insert" ? "text-emerald-300" : "text-gold-400"}>{a.action === "insert" ? "added" : a.action === "delete" ? "deleted" : "changed"}</span>{" "}
                {(tableLabels[a.table_name] ?? a.table_name).toLowerCase()} {label && <strong>{label}</strong>}
              </p>
              {diff && diff.length > 0 && <p className="mt-0.5 text-white/60">{diff.join(" · ")}</p>}
              {a.reason && <p className="mt-0.5 text-white/60">Reason: {a.reason}</p>}
            </li>
          );
        })}
      </ul>
      {rows && shown.length === 0 && <p className="text-sm text-white/65">Nothing recorded yet.</p>}
    </Panel>
  );
}
