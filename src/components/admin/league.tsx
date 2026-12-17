"use client";

import { useCallback, useState } from "react";
import { TeamCrest } from "../forms";
import {
  L, Msg, Panel, Search, SeasonSelect, TeamSelect, btn, btnDanger, btnGhost, confirmAction, input, matches, sb, useAction, useData, useDivisions,
  type Division, type Season, type Team,
} from "./kit";

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

type PlayerLite = { id: string; display_name: string; team_id: string | null };

export function TeamsPanel({ teams, reload }: { teams: Team[]; reload: () => void }) {
  const loadPlayers = useCallback(() => sb().rpc("admin_players"), []);
  const [players] = useData<PlayerLite[]>(loadPlayers as never);
  const playerName = (id: string | null) => (id ? players?.find((p) => p.id === id)?.display_name ?? "Unknown player" : null);
  const [q, setQ] = useState("");
  const [show, setShow] = useState<"active" | "archived" | "all">("active");
  const [form, setForm] = useState({ name: "", short_name: "", logo_url: "" });
  const [editing, setEditing] = useState<Team | null>(null);
  const act = useAction(reload);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = form.name.trim();
    const ok = await act.run(
      () => sb().from("teams").insert({ name, slug: slugify(name), short_name: form.short_name.trim().toUpperCase() || null, logo_url: form.logo_url.trim() || null }),
      `Added ${name}.`,
    );
    if (ok) setForm({ name: "", short_name: "", logo_url: "" });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const ok = await act.run(
      () => sb().from("teams").update({ name: editing.name.trim(), short_name: editing.short_name?.trim().toUpperCase() || null, logo_url: editing.logo_url?.trim() || null, manager_id: editing.manager_id || null }).eq("id", editing.id),
      `Saved ${editing.name}.`,
    );
    if (ok) setEditing(null);
  };

  const setStatus = async (t: Team, status: "active" | "archived") => {
    if (status === "archived" && !(await confirmAction(`Archive ${t.name}? It disappears from sign-up and team pickers. Past results stay.`))) return;
    act.run(() => sb().from("teams").update({ status }).eq("id", t.id), status === "archived" ? `Archived ${t.name}.` : `Restored ${t.name}.`);
  };

  const shown = teams.filter((t) => (show === "all" || t.status === show) && matches(q, t.name, t.short_name));

  return (
    <Panel
      title="Teams"
      intro="Teams players can pick when they sign up. Each team's manager can submit home results, upload stat proof and ask for a new logo. Archive a team instead of deleting it so its history stays."
      actions={
        <div className="flex flex-wrap gap-2">
          <Search value={q} onChange={setQ} placeholder="Search teams" />
          <select aria-label="Show" value={show} onChange={(e) => setShow(e.target.value as typeof show)} className={`${input} w-auto`}>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
            <option value="all">All</option>
          </select>
        </div>
      }
    >
      <form onSubmit={add} className="grid gap-3 rounded border border-white/10 p-3 sm:grid-cols-[2fr_1fr_2fr_auto] sm:items-end">
        <L label="New team name"><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} maxLength={60} /></L>
        <L label="Short name"><input value={form.short_name} onChange={(e) => setForm({ ...form, short_name: e.target.value })} className={input} maxLength={5} placeholder="e.g. RFX" /></L>
        <L label="Badge image link"><input value={form.logo_url} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} className={input} placeholder="/images/teams/... or https://" /></L>
        <button className={btn} disabled={act.busy}>Add team</button>
      </form>
      <Msg msg={act.msg} />
      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((t) =>
          editing?.id === t.id ? (
            <li key={t.id} className="rounded border border-pink-500/50 p-3 sm:col-span-2 xl:col-span-3">
              <form onSubmit={save} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_2fr_2fr_auto_auto] lg:items-end">
                <L label="Name"><input required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className={input} /></L>
                <L label="Short name"><input value={editing.short_name ?? ""} onChange={(e) => setEditing({ ...editing, short_name: e.target.value })} className={input} maxLength={5} /></L>
                <L label="Badge image link"><input value={editing.logo_url ?? ""} onChange={(e) => setEditing({ ...editing, logo_url: e.target.value })} className={input} /></L>
                <L label="Manager">
                  <select value={editing.manager_id ?? ""} onChange={(e) => setEditing({ ...editing, manager_id: e.target.value || null })} className={input}>
                    <option value="">No manager</option>
                    {[...(players ?? [])]
                      .sort((a, b) => Number(b.team_id === editing.id) - Number(a.team_id === editing.id) || a.display_name.localeCompare(b.display_name))
                      .map((p) => <option key={p.id} value={p.id}>{p.display_name}{p.team_id === editing.id ? " (in this team)" : ""}</option>)}
                  </select>
                </L>
                <button className={btn} disabled={act.busy}>Save</button>
                <button type="button" className={btnGhost} onClick={() => setEditing(null)}>Cancel</button>
              </form>
            </li>
          ) : (
            <li key={t.id} className={`flex items-center gap-3 rounded border border-white/10 p-2.5 ${t.status === "archived" ? "opacity-60" : ""}`}>
              <TeamCrest team={t} size={30} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{t.name}{t.status === "archived" && <span className="ml-2 text-xs uppercase text-white/65">archived</span>}</span>
                <span className="block truncate text-xs text-white/55">{t.manager_id ? `Manager: ${playerName(t.manager_id)}` : "No manager"}</span>
              </span>
              <button className={btnGhost} onClick={() => setEditing(t)}>Edit</button>
              {t.status === "active" ? (
                <button className={btnDanger} disabled={act.busy} onClick={() => setStatus(t, "archived")}>Archive</button>
              ) : (
                <button className={btnGhost} disabled={act.busy} onClick={() => setStatus(t, "active")}>Restore</button>
              )}
            </li>
          ),
        )}
      </ul>
      {shown.length === 0 && <p className="text-sm text-white/65">No teams match.</p>}
    </Panel>
  );
}

export function SeasonsPanel({ seasons, reload, teams }: { seasons: Season[]; reload: () => void; teams: Team[] }) {
  const current = seasons.find((s) => s.is_current) ?? seasons[0];
  const [seasonId, setSeasonId] = useState(current?.id ?? "");
  const season = seasons.find((s) => s.id === seasonId) ?? current;
  const [newSeason, setNewSeason] = useState({ name: "", game: "EA SPORTS FC 27" });
  const [rules, setRules] = useState<Season | null>(null);
  const act = useAction(reload);

  const addSeason = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await act.run(() => sb().from("seasons").insert({ name: newSeason.name.trim(), game: newSeason.game.trim() || "EA SPORTS FC 27" }), `Created ${newSeason.name}. Make it current when it starts.`);
    if (ok) setNewSeason({ name: "", game: "EA SPORTS FC 27" });
  };

  const makeCurrent = async (s: Season) => {
    if (!(await confirmAction(`Make ${s.name} the current season? The public pages switch to it straight away.`))) return;
    await act.run(async () => {
      const off = await sb().from("seasons").update({ is_current: false }).eq("is_current", true);
      if (off.error) return off;
      return sb().from("seasons").update({ is_current: true }).eq("id", s.id);
    }, `${s.name} is now the current season.`);
  };

  const saveRules = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rules) return;
    const ok = await act.run(
      () => sb().from("seasons").update({ name: rules.name.trim(), game: rules.game.trim(), points_win: rules.points_win, points_draw: rules.points_draw, points_loss: rules.points_loss }).eq("id", rules.id),
      "Season saved. The table recalculates on its own.",
    );
    if (ok) setRules(null);
  };

  if (!season) return null;
  const r = rules?.id === season.id ? rules : null;

  return (
    <div className="space-y-6">
      <Panel
        title="Season and points"
        intro="Points per result apply to every division in the season."
        actions={<SeasonSelect seasons={seasons} value={season.id} onChange={(v) => { setSeasonId(v); setRules(null); }} />}
      >
        <Msg msg={act.msg} />
        {r ? (
          <form onSubmit={saveRules} className="grid gap-3 sm:grid-cols-5 sm:items-end">
            <L label="Season name"><input required value={r.name} onChange={(e) => setRules({ ...r, name: e.target.value })} className={input} /></L>
            <L label="Game"><input required value={r.game} onChange={(e) => setRules({ ...r, game: e.target.value })} className={input} /></L>
            <L label="Win"><input type="number" min={0} max={10} required value={r.points_win} onChange={(e) => setRules({ ...r, points_win: Number(e.target.value) })} className={input} /></L>
            <L label="Draw"><input type="number" min={0} max={10} required value={r.points_draw} onChange={(e) => setRules({ ...r, points_draw: Number(e.target.value) })} className={input} /></L>
            <L label="Loss"><input type="number" min={0} max={10} required value={r.points_loss} onChange={(e) => setRules({ ...r, points_loss: Number(e.target.value) })} className={input} /></L>
            <div className="flex gap-2 sm:col-span-5">
              <button className={btn} disabled={act.busy}>Save season</button>
              <button type="button" className={btnGhost} onClick={() => setRules(null)}>Cancel</button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <p><strong>{season.name}</strong> · {season.game}</p>
            <p className="text-white/70">Win {season.points_win} · Draw {season.points_draw} · Loss {season.points_loss}</p>
            <p className="text-white/65">Tie-breaks: goal difference, then goals scored</p>
            <button className={btnGhost} onClick={() => setRules(season)}>Edit</button>
            {!season.is_current && <button className={btnGhost} disabled={act.busy} onClick={() => makeCurrent(season)}>Make current</button>}
          </div>
        )}
        <form onSubmit={addSeason} className="flex flex-wrap items-end gap-3 border-t border-white/10 pt-4">
          <L label="New season name"><input required value={newSeason.name} onChange={(e) => setNewSeason({ ...newSeason, name: e.target.value })} className={input} placeholder="Season 7" /></L>
          <L label="Game"><input value={newSeason.game} onChange={(e) => setNewSeason({ ...newSeason, game: e.target.value })} className={input} /></L>
          <button className={btnGhost} disabled={act.busy}>Create season</button>
        </form>
      </Panel>
      <DivisionsPanel season={season} teams={teams} />
    </div>
  );
}

type DivTeam = { division_id: string; team_id: string };
type Adjustment = { id: string; division_id: string; team_id: string; points: number; reason: string; created_at: string };

function DivisionsPanel({ season, teams }: { season: Season; teams: Team[] }) {
  const [divisions, , reloadDivs] = useDivisions(season.id);
  const loadMembers = useCallback(() => sb().from("division_teams").select("division_id, team_id"), []);
  const [members, , reloadMembers] = useData<DivTeam[]>(loadMembers);
  const loadAdj = useCallback(() => sb().from("points_adjustments").select("*").order("created_at", { ascending: false }), []);
  const [adjustments, , reloadAdj] = useData<Adjustment[]>(loadAdj);
  const reloadAll = () => { reloadDivs(); reloadMembers(); reloadAdj(); };
  const act = useAction(reloadAll);
  const [newDiv, setNewDiv] = useState({ name: "", playoff_places: 7 });

  const addDivision = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await act.run(
      () => sb().from("divisions").insert({ season_id: season.id, name: newDiv.name.trim(), playoff_places: newDiv.playoff_places, sort_order: (divisions?.length ?? 0) + 1 }),
      `Added ${newDiv.name}.`,
    );
    if (ok) setNewDiv({ name: "", playoff_places: 7 });
  };

  const teamName = (id: string) => teams.find((t) => t.id === id)?.name ?? "Unknown team";

  return (
    <Panel title="Divisions" intro={`Divisions in ${season.name}, the teams in each, and any points deductions or bonuses.`}>
      <Msg msg={act.msg} />
      <form onSubmit={addDivision} className="flex flex-wrap items-end gap-3 rounded border border-white/10 p-3">
        <L label="New division"><input required value={newDiv.name} onChange={(e) => setNewDiv({ ...newDiv, name: e.target.value })} className={input} placeholder="Premier Division" /></L>
        <L label="Playoff places"><input type="number" min={0} max={20} value={newDiv.playoff_places} onChange={(e) => setNewDiv({ ...newDiv, playoff_places: Number(e.target.value) })} className={`${input} w-24`} /></L>
        <button className={btn} disabled={act.busy}>Add division</button>
      </form>
      {divisions?.length === 0 && <p className="text-sm text-white/65">No divisions yet. Add one to start the league table.</p>}
      <div className="grid gap-4 xl:grid-cols-2">
        {divisions?.map((d) => (
          <DivisionCard
            key={d.id}
            division={d}
            teams={teams}
            inDivision={(members ?? []).filter((m) => m.division_id === d.id).map((m) => m.team_id)}
            adjustments={(adjustments ?? []).filter((a) => a.division_id === d.id)}
            teamName={teamName}
            act={act}
          />
        ))}
      </div>
    </Panel>
  );
}

function DivisionCard({ division: d, teams, inDivision, adjustments, teamName, act }: {
  division: Division; teams: Team[]; inDivision: string[]; adjustments: Adjustment[]; teamName: (id: string) => string; act: ReturnType<typeof useAction>;
}) {
  const [edit, setEdit] = useState<Division | null>(null);
  const [addTeam, setAddTeam] = useState("");
  const [adj, setAdj] = useState({ team_id: "", points: -3, reason: "" });

  const remove = async () => {
    if (!(await confirmAction(`Delete ${d.name}? Its teams are unlinked and its points adjustments deleted. Fixtures stay but lose their division.`))) return;
    act.run(() => sb().from("divisions").delete().eq("id", d.id), `Deleted ${d.name}.`);
  };

  return (
    <div className="rounded border border-white/10 p-3">
      {edit ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (await act.run(() => sb().from("divisions").update({ name: edit.name.trim(), playoff_places: edit.playoff_places, sort_order: edit.sort_order }).eq("id", d.id), `Saved ${edit.name}.`)) setEdit(null);
          }}
          className="mb-3 flex flex-wrap items-end gap-2"
        >
          <L label="Name"><input required value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} className={input} /></L>
          <L label="Playoff places"><input type="number" min={0} max={20} value={edit.playoff_places} onChange={(e) => setEdit({ ...edit, playoff_places: Number(e.target.value) })} className={`${input} w-20`} /></L>
          <L label="Order"><input type="number" min={0} value={edit.sort_order} onChange={(e) => setEdit({ ...edit, sort_order: Number(e.target.value) })} className={`${input} w-20`} /></L>
          <button className={btn} disabled={act.busy}>Save</button>
          <button type="button" className={btnGhost} onClick={() => setEdit(null)}>Cancel</button>
        </form>
      ) : (
        <div className="mb-3 flex items-center gap-2">
          <h3 className="font-display flex-1 text-lg font-bold uppercase">{d.name} <span className="text-sm font-normal normal-case text-white/65">· top {d.playoff_places} to playoffs</span></h3>
          <button className={btnGhost} onClick={() => setEdit(d)}>Edit</button>
          <button className={btnDanger} disabled={act.busy} onClick={remove}>Delete</button>
        </div>
      )}

      <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-white/65">Teams ({inDivision.length})</p>
      <ul className="mb-2 flex flex-wrap gap-1.5">
        {inDivision.map((id) => (
          <li key={id} className="flex items-center gap-1 rounded bg-navy-800 py-1 pl-2.5 pr-1 text-sm">
            {teamName(id)}
            <button
              aria-label={`Remove ${teamName(id)} from ${d.name}`}
              className="rounded px-1.5 text-white/65 hover:bg-rose-400/20 hover:text-rose-200"
              onClick={() => confirmAction(`Remove ${teamName(id)} from ${d.name}? Their results stay but they leave this table.`).then((ok) => ok && act.run(() => sb().from("division_teams").delete().eq("division_id", d.id).eq("team_id", id), `Removed ${teamName(id)}.`))}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (await act.run(() => sb().from("division_teams").insert({ division_id: d.id, team_id: addTeam }), `Added ${teamName(addTeam)} to ${d.name}.`)) setAddTeam("");
        }}
        className="mb-4 flex gap-2"
      >
        <TeamSelect teams={teams.filter((t) => !inDivision.includes(t.id))} value={addTeam} onChange={setAddTeam} label="Add a team" />
        <button className={btnGhost} disabled={act.busy || !addTeam}>Add</button>
      </form>

      <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-white/65">Points adjustments</p>
      <ul className="mb-2 space-y-1 text-sm">
        {adjustments.map((a) => (
          <li key={a.id} className="flex items-center gap-2">
            <span className={`w-10 font-bold ${a.points < 0 ? "text-rose-300" : "text-emerald-300"}`}>{a.points > 0 ? `+${a.points}` : a.points}</span>
            <span className="flex-1">{teamName(a.team_id)} <span className="text-white/65">· {a.reason}</span></span>
            <button className={btnDanger} disabled={act.busy} onClick={() => confirmAction("Delete this points adjustment?").then((ok) => ok && act.run(() => sb().from("points_adjustments").delete().eq("id", a.id), "Adjustment deleted."))}>Delete</button>
          </li>
        ))}
        {adjustments.length === 0 && <li className="text-white/60">None</li>}
      </ul>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (await act.run(() => sb().from("points_adjustments").insert({ division_id: d.id, team_id: adj.team_id, points: adj.points, reason: adj.reason.trim() }), "Adjustment added."))
            setAdj({ team_id: "", points: -3, reason: "" });
        }}
        className="grid gap-2 sm:grid-cols-[2fr_80px_2fr_auto]"
      >
        <TeamSelect teams={teams.filter((t) => inDivision.includes(t.id))} value={adj.team_id} onChange={(v) => setAdj({ ...adj, team_id: v })} label="Team" />
        <input aria-label="Points" type="number" required value={adj.points} onChange={(e) => setAdj({ ...adj, points: Number(e.target.value) })} className={input} />
        <input aria-label="Reason" required placeholder="Reason, e.g. forfeit" value={adj.reason} onChange={(e) => setAdj({ ...adj, reason: e.target.value })} className={input} />
        <button className={btnGhost} disabled={act.busy}>Add</button>
      </form>
    </div>
  );
}
