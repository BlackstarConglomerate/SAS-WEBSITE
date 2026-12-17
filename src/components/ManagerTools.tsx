"use client";

import { useCallback, useEffect, useState } from "react";
import { friendlyError, type DbTeam } from "@/lib/supabase/account";
import { supabase } from "@/lib/supabase/client";
import { acceptImages, signedUrls, uploadImage } from "@/lib/supabase/uploads";
import { defaultRules, linePoints, type ScoringRules, type StatLine } from "@/lib/points";
import { LogoPicker, Notice, TeamCrest, buttonClass, inputClass } from "./forms";

const teamCols = "id, name, slug, short_name, logo_url";
const MAX_PROOFS = 6;

type Match = {
  id: string;
  season_id: string;
  competition: string;
  kickoff_at: string;
  status: "scheduled" | "played" | "postponed" | "cancelled";
  home_score: number | null;
  away_score: number | null;
  home_team_id: string;
  away_team_id: string;
  home: { name: string } | null;
  away: { name: string } | null;
  /** Worked out when the list loads, so rendering stays pure. */
  kickedOff: boolean;
};
type Submission = { id: string; match_id: string; home_score: number; away_score: number; status: string; review_note: string | null; created_at: string };
type Proof = { id: string; match_id: string; path: string; uploaded_by: string };
type LogoRequest = { id: string; status: string; review_note: string | null; logo_path: string };
type SentLine = StatLine & { user_id: string | null; player_name: string };
type StatSubmission = { id: string; match_id: string; status: string; review_note: string | null; lines: SentLine[] };
type RosterPlayer = { user_id: string; display_name: string };

type TeamData = {
  team: DbTeam;
  matches: Match[];
  submissions: Submission[];
  proofs: Proof[];
  logoRequest: LogoRequest | null;
  stats: StatSubmission[];
  roster: RosterPlayer[];
  rules: Record<string, ScoringRules>;
};

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });

async function loadTeam(team: DbTeam): Promise<TeamData> {
  const sb = supabase();
  const soon = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const m = await sb
    .from("matches")
    .select("id, season_id, competition, kickoff_at, status, home_score, away_score, home_team_id, away_team_id, home:teams!matches_home_team_id_fkey(name), away:teams!matches_away_team_id_fkey(name)")
    .or(`home_team_id.eq.${team.id},away_team_id.eq.${team.id}`)
    .neq("status", "cancelled")
    .lte("kickoff_at", soon)
    .order("kickoff_at", { ascending: false })
    .limit(30);
  if (m.error) throw new Error(m.error.message);
  const now = Date.now();
  const matches = ((m.data ?? []) as unknown as Omit<Match, "kickedOff">[]).map((x) => ({ ...x, kickedOff: new Date(x.kickoff_at).getTime() <= now }));
  const ids = matches.map((x) => x.id);
  const none = ["00000000-0000-0000-0000-000000000000"];
  const seasons = [...new Set(matches.map((x) => x.season_id))];
  const [s, p, l, st, ro, ru] = await Promise.all([
    sb.from("result_submissions").select("id, match_id, home_score, away_score, status, review_note, created_at").in("match_id", ids.length ? ids : none).neq("status", "withdrawn").order("created_at", { ascending: false }),
    sb.from("match_proofs").select("id, match_id, path, uploaded_by").eq("team_id", team.id).in("match_id", ids.length ? ids : none).order("created_at"),
    sb.from("logo_requests").select("id, status, review_note, logo_path").eq("team_id", team.id).in("status", ["pending", "rejected"]).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    sb
      .from("stat_submissions")
      .select("id, match_id, status, review_note, lines:stat_lines(user_id, player_name, motm, goals, assists, clean_sheet, possession_won, possession_lost, rating)")
      .eq("team_id", team.id)
      .in("match_id", ids.length ? ids : none)
      .in("status", ["pending", "approved", "rejected"])
      .order("created_at", { ascending: false }),
    sb.rpc("team_roster", { p_team: team.id }),
    sb.from("scoring_rules").select("*").in("season_id", seasons.length ? seasons : none),
  ]);
  const rules = Object.fromEntries(((ru.data ?? []) as (ScoringRules & { season_id: string })[]).map((r) => [r.season_id, r]));
  return {
    team,
    matches,
    submissions: (s.data ?? []) as Submission[],
    proofs: (p.data ?? []) as Proof[],
    logoRequest: (l.data as LogoRequest) ?? null,
    stats: (st.data ?? []) as StatSubmission[],
    roster: (ro.data ?? []) as RosterPlayer[],
    rules,
  };
}

async function fetchManaged(userId: string): Promise<TeamData[]> {
  const { data, error } = await supabase().from("teams").select(teamCols).eq("manager_id", userId).eq("status", "active").order("name");
  if (error) throw new Error(error.message);
  return Promise.all(((data ?? []) as DbTeam[]).map(loadTeam));
}

/** Tools for team managers: logo changes, result submission (home team) and stat proof uploads. */
export default function ManagerTools({ userId }: { userId: string }) {
  const [teams, setTeams] = useState<TeamData[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [tick, setTick] = useState(0);
  const load = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    fetchManaged(userId).then(setTeams, (e: Error) => setError(e.message));
  }, [userId, tick]);

  if (error) return <Notice tone="error">Your manager tools couldn&apos;t be loaded: {error}</Notice>;
  if (!teams || teams.length === 0) return null;

  return (
    <>
      {teams.map((t) => (
        <ManagerCard key={t.team.id} data={t} userId={userId} reload={load} />
      ))}
    </>
  );
}

function ManagerCard({ data, userId, reload }: { data: TeamData; userId: string; reload: () => void }) {
  const { team, matches, submissions, proofs, logoRequest, stats, roster, rules } = data;
  return (
    <section className="space-y-6 rounded-xl border border-pink-500/30 bg-navy-900 p-6">
      <div className="flex flex-wrap items-center gap-4">
        <TeamCrest team={team} size={48} />
        <div>
          <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-pink-400">Manager tools</p>
          <h2 className="font-display text-3xl font-extrabold uppercase leading-none">{team.name}</h2>
        </div>
      </div>

      <div>
        <h3 className="font-display text-xl font-bold uppercase">Completed fixtures</h3>
        <p className="mt-1 text-sm text-white/60">
          For each fixture, send your players&apos; stats and up to {MAX_PROOFS} pictures as proof. When you&apos;re the home team, you also submit the score. An admin checks everything before it counts towards the table and the player points.
        </p>
        {matches.length === 0 ? (
          <p className="mt-4 rounded border border-white/10 px-4 py-3 text-sm text-white/60">No fixtures have been played yet. They show here from kick-off.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {matches.map((m) => (
              <MatchRow
                key={m.id}
                match={m}
                teamId={team.id}
                userId={userId}
                submission={submissions.find((s) => s.match_id === m.id) ?? null}
                proofs={proofs.filter((p) => p.match_id === m.id)}
                stats={stats.filter((x) => x.match_id === m.id)}
                roster={roster}
                rules={rules[m.season_id] ?? defaultRules}
                reload={reload}
              />
            ))}
          </ul>
        )}
      </div>

      <LogoChange team={team} userId={userId} request={logoRequest} reload={reload} />
    </section>
  );
}

function MatchRow({ match: m, teamId, userId, submission, proofs, stats, roster, rules, reload }: {
  match: Match; teamId: string; userId: string; submission: Submission | null; proofs: Proof[]; stats: StatSubmission[]; roster: RosterPlayer[]; rules: ScoringRules; reload: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const latestStats = stats[0] ?? null;
  const statsLabel = !latestStats ? "not sent" : latestStats.status === "pending" ? "waiting for approval" : latestStats.status === "approved" ? "approved" : "not approved";
  const isHome = m.home_team_id === teamId;
  const played = m.status === "played";
  const canProve = played || (m.kickedOff && m.status === "scheduled");

  return (
    <li className="rounded-lg border border-white/10 bg-navy-950/50 p-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <p className="min-w-0 flex-1 font-semibold">
          {m.home?.name ?? "Home"} {played ? <span className="font-display mx-1 text-pink-300">{m.home_score} – {m.away_score}</span> : <span className="mx-1 text-white/50">v</span>} {m.away?.name ?? "Away"}
        </p>
        <p className="text-sm text-white/60">{m.competition} · {when(m.kickoff_at)}</p>
      </div>

      <div className="mt-3 space-y-3">
        {!played && <ResultStatus match={m} isHome={isHome} submission={submission} reload={reload} />}
        {canProve ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setStatsOpen(!statsOpen)} aria-expanded={statsOpen} className="font-display rounded border border-white/25 px-3 py-1.5 text-sm font-semibold uppercase tracking-wide hover:border-white">
                Player stats ({statsLabel}) {statsOpen ? "▲" : "▼"}
              </button>
              <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="font-display rounded border border-white/25 px-3 py-1.5 text-sm font-semibold uppercase tracking-wide hover:border-white">
                Proof of stats ({proofs.length}/{MAX_PROOFS}) {open ? "▲" : "▼"}
              </button>
            </div>
            {statsOpen && <PlayerStatsForm match={m} teamId={teamId} roster={roster} rules={rules} latest={latestStats} reload={reload} />}
            {open && <ProofUploader match={m} teamId={teamId} userId={userId} proofs={proofs} reload={reload} />}
          </div>
        ) : (
          <p className="text-sm text-white/55">You can upload stat proof from kick-off.</p>
        )}
      </div>
    </li>
  );
}

function ResultStatus({ match: m, isHome, submission, reload }: { match: Match; isHome: boolean; submission: Submission | null; reload: () => void }) {
  const [editing, setEditing] = useState(false);
  const [home, setHome] = useState("");
  const [away, setAway] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pending = submission?.status === "pending" ? submission : null;
  const rejected = submission?.status === "rejected" ? submission : null;

  if (!isHome) {
    return pending ? (
      <p className="text-sm text-gold-400">{m.home?.name} submitted {pending.home_score} – {pending.away_score}. An admin will check it. If it&apos;s wrong, use the contact form.</p>
    ) : (
      <p className="text-sm text-white/55">The home manager submits the result.</p>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabase().rpc("submit_result", { p_match: m.id, p_home: Number(home), p_away: Number(away), p_note: note.trim() || null });
    setBusy(false);
    if (error) return setError(friendlyError(error.message));
    setEditing(false);
    reload();
  }

  if (pending && !editing) {
    return (
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="text-gold-400">You submitted {pending.home_score} – {pending.away_score}. Waiting for admin approval.</span>
        <button type="button" onClick={() => { setHome(String(pending.home_score)); setAway(String(pending.away_score)); setEditing(true); }} className="text-pink-400 hover:underline">Change it</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      {rejected && !editing && (
        <Notice tone="error">Your result of {rejected.home_score} – {rejected.away_score} wasn&apos;t approved.{rejected.review_note && <> Reason: {rejected.review_note}</>} You can submit it again.</Notice>
      )}
      <div className="flex flex-wrap items-end gap-2">
        <label className="text-sm">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-white/60">{m.home?.name ?? "Home"}</span>
          <input type="number" inputMode="numeric" min={0} max={99} required value={home} onChange={(e) => setHome(e.target.value)} className={`${inputClass} w-20`} />
        </label>
        <span className="pb-3 text-white/50">–</span>
        <label className="text-sm">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-white/60">{m.away?.name ?? "Away"}</span>
          <input type="number" inputMode="numeric" min={0} max={99} required value={away} onChange={(e) => setAway(e.target.value)} className={`${inputClass} w-20`} />
        </label>
        <input aria-label="Note for the admin (optional)" placeholder="Note for the admin (optional)" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} className={`${inputClass} min-w-48 flex-1`} />
        <button type="submit" disabled={busy} className={buttonClass}>{busy ? "Sending…" : "Submit result"}</button>
        {editing && <button type="button" onClick={() => setEditing(false)} className="pb-3 text-sm text-pink-400 hover:underline">Cancel</button>}
      </div>
      {error && <Notice tone="error">{error}</Notice>}
    </form>
  );
}

type Row = StatLine & { key: string; user_id: string; player_name: string };
const OTHER = "__other";
const blankRow = (): Row => ({ key: crypto.randomUUID(), user_id: "", player_name: "", motm: false, goals: 0, assists: 0, clean_sheet: false, possession_won: 0, possession_lost: 0, rating: 6 });

function PlayerStatsForm({ match, teamId, roster, rules, latest, reload }: { match: Match; teamId: string; roster: RosterPlayer[]; rules: ScoringRules; latest: StatSubmission | null; reload: () => void }) {
  const [rows, setRows] = useState<Row[]>(() =>
    latest && latest.lines.length
      ? latest.lines.map((l) => ({ ...l, key: crypto.randomUUID(), user_id: l.user_id ?? OTHER, player_name: l.player_name, rating: Number(l.rating) }))
      : [blankRow()],
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const set = (key: string, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : patch.motm ? { ...r, motm: false } : r)));
  const num = "w-16 rounded border border-white/15 bg-navy-950 px-2 py-1.5 text-center text-sm focus:border-pink-500 focus:outline-none";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    const missing = rows.find((r) => !r.user_id || (r.user_id === OTHER && r.player_name.trim().length < 2));
    if (missing) return setError("Pick a player (or type a name) on every row.");
    setBusy(true);
    const lines = rows.map((r) => ({
      user_id: r.user_id === OTHER ? null : r.user_id,
      player_name: r.user_id === OTHER ? r.player_name.trim() : null,
      motm: r.motm,
      goals: Number(r.goals) || 0,
      assists: Number(r.assists) || 0,
      clean_sheet: r.clean_sheet,
      possession_won: Number(r.possession_won) || 0,
      possession_lost: Number(r.possession_lost) || 0,
      rating: Number(r.rating),
    }));
    const { error } = await supabase().rpc("submit_player_stats", { p_match: match.id, p_team: teamId, p_lines: lines });
    setBusy(false);
    if (error) return setError(friendlyError(error.message));
    setSaved(true);
    reload();
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded border border-white/10 p-3">
      {latest?.status === "pending" && <Notice>These stats are waiting for admin approval. Sending again replaces them.</Notice>}
      {latest?.status === "approved" && <Notice tone="success">These stats are approved and count towards the leaderboard. If you send a correction, it needs approval again.</Notice>}
      {latest?.status === "rejected" && <Notice tone="error">These stats weren&apos;t approved.{latest.review_note && <> Reason: {latest.review_note}</>} Fix them and send again.</Notice>}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wider text-white/60">
              <th className="py-1 pr-2">Player</th>
              <th className="px-1 py-1 text-center" title="Man of the Match">MOTM</th>
              <th className="px-1 py-1 text-center">Goals</th>
              <th className="px-1 py-1 text-center">Assists</th>
              <th className="px-1 py-1 text-center">Clean sheet</th>
              <th className="px-1 py-1 text-center">Poss. won</th>
              <th className="px-1 py-1 text-center">Poss. lost</th>
              <th className="px-1 py-1 text-center">Rating</th>
              <th className="px-1 py-1 text-center">Points</th>
              <th className="sr-only">Remove</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.key} className="border-t border-white/5 align-middle">
                <td className="py-1.5 pr-2">
                  <div className="flex flex-col gap-1">
                    <select aria-label={`Player ${i + 1}`} value={r.user_id} onChange={(e) => set(r.key, { user_id: e.target.value })} className={`${inputClass} py-1.5`}>
                      <option value="">Choose a player…</option>
                      {roster.map((p) => <option key={p.user_id} value={p.user_id}>{p.display_name}</option>)}
                      <option value={OTHER}>Someone else (type their name)</option>
                    </select>
                    {r.user_id === OTHER && (
                      <input aria-label={`Player ${i + 1} name`} placeholder="Gamertag or name" maxLength={40} value={r.player_name} onChange={(e) => set(r.key, { player_name: e.target.value })} className={`${inputClass} py-1.5`} />
                    )}
                  </div>
                </td>
                <td className="px-1 text-center"><input type="radio" name={`motm-${match.id}`} aria-label={`Player ${i + 1} Man of the Match`} checked={r.motm} onChange={() => set(r.key, { motm: true })} className="h-4 w-4 accent-pink-500" /></td>
                <td className="px-1 text-center"><input type="number" min={0} max={30} aria-label={`Player ${i + 1} goals`} value={r.goals} onChange={(e) => set(r.key, { goals: Number(e.target.value) })} className={num} /></td>
                <td className="px-1 text-center"><input type="number" min={0} max={30} aria-label={`Player ${i + 1} assists`} value={r.assists} onChange={(e) => set(r.key, { assists: Number(e.target.value) })} className={num} /></td>
                <td className="px-1 text-center"><input type="checkbox" aria-label={`Player ${i + 1} clean sheet`} checked={r.clean_sheet} onChange={(e) => set(r.key, { clean_sheet: e.target.checked })} className="h-4 w-4 accent-pink-500" /></td>
                <td className="px-1 text-center"><input type="number" min={0} max={200} aria-label={`Player ${i + 1} possessions won`} value={r.possession_won} onChange={(e) => set(r.key, { possession_won: Number(e.target.value) })} className={num} /></td>
                <td className="px-1 text-center"><input type="number" min={0} max={200} aria-label={`Player ${i + 1} possessions lost`} value={r.possession_lost} onChange={(e) => set(r.key, { possession_lost: Number(e.target.value) })} className={num} /></td>
                <td className="px-1 text-center"><input type="number" min={0} max={10} step={0.1} required aria-label={`Player ${i + 1} match rating`} value={r.rating} onChange={(e) => set(r.key, { rating: Number(e.target.value) })} className={num} /></td>
                <td className="font-display px-1 text-center text-lg font-bold text-pink-300">{linePoints(r, rules)}</td>
                <td className="pl-1 text-right">
                  {rows.length > 1 && <button type="button" aria-label={`Remove player ${i + 1}`} onClick={() => setRows(rows.filter((x) => x.key !== r.key))} className="rounded px-2 text-white/60 hover:bg-rose-400/20 hover:text-rose-200">×</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {rows.length < 25 && <button type="button" onClick={() => setRows([...rows, blankRow()])} className="text-sm text-pink-400 hover:underline">+ Add a player</button>}
        <p className="text-xs text-white/55">
          Points: MOTM {rules.motm}, goal {rules.goal}, assist {rules.assist}, clean sheet {rules.clean_sheet}, possession won {rules.possession_won}, possession lost {rules.possession_lost}, rating × {rules.rating_multiplier}.
        </p>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      {saved && <Notice tone="success">Sent. An admin will check them against your stat pictures.</Notice>}
      <button type="submit" disabled={busy} className={buttonClass}>{busy ? "Sending…" : "Send player stats"}</button>
    </form>
  );
}

function ProofUploader({ match, teamId, userId, proofs, reload }: { match: Match; teamId: string; userId: string; proofs: Proof[]; reload: () => void }) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const left = MAX_PROOFS - proofs.length;
  const pathKey = proofs.map((p) => p.path).join(",");

  useEffect(() => {
    const paths = pathKey ? pathKey.split(",") : [];
    signedUrls("stat-proofs", paths).then(setUrls, () => setUrls({}));
  }, [pathKey]);

  async function add(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);
    const list = Array.from(files);
    if (list.length > left) return setError(`You can add ${left} more picture${left === 1 ? "" : "s"} for this fixture.`);
    setBusy(true);
    try {
      for (const f of list) {
        const path = await uploadImage("stat-proofs", f, userId);
        const { error } = await supabase().rpc("add_match_proof", { p_match: match.id, p_team: teamId, p_path: path });
        if (error) {
          await supabase().storage.from("stat-proofs").remove([path]);
          throw new Error(friendlyError(error.message));
        }
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      reload();
    }
  }

  async function remove(p: Proof) {
    setBusy(true);
    const { data, error } = await supabase().rpc("delete_match_proof", { p_proof: p.id });
    if (!error && data) await supabase().storage.from("stat-proofs").remove([data as string]);
    setBusy(false);
    if (error) setError(friendlyError(error.message));
    reload();
  }

  return (
    <div className="mt-3 space-y-3">
      {proofs.length > 0 && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {proofs.map((p, i) => (
            <li key={p.id} className="group relative aspect-square overflow-hidden rounded border border-white/10 bg-black">
              {urls[p.path] ? (
                <a href={urls[p.path]} target="_blank" rel="noopener noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={urls[p.path]} alt={`Stat proof ${i + 1}`} className="h-full w-full object-cover" />
                </a>
              ) : (
                <span className="flex h-full items-center justify-center text-xs text-white/50">Picture {i + 1}</span>
              )}
              {p.uploaded_by === userId && (
                <button type="button" disabled={busy} onClick={() => remove(p)} aria-label={`Delete stat proof ${i + 1}`} className="absolute right-1 top-1 rounded bg-black/75 px-1.5 text-sm text-rose-200 hover:bg-rose-500/60">×</button>
              )}
            </li>
          ))}
        </ul>
      )}
      {left > 0 ? (
        <label className="block text-sm">
          <span className="mb-1 block text-white/70">Add pictures ({left} left). Screenshots of the post-match stats work best.</span>
          <input type="file" accept={acceptImages} multiple disabled={busy} onChange={(e) => { add(e.target.files); e.target.value = ""; }} className="block w-full text-sm text-white/70 file:mr-3 file:rounded file:border-0 file:bg-pink-600 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-pink-700" />
        </label>
      ) : (
        <p className="text-sm text-white/60">You&apos;ve added the maximum of {MAX_PROOFS} pictures. Delete one to add another.</p>
      )}
      {busy && <p className="text-sm text-white/60">Uploading…</p>}
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}

function LogoChange({ team, userId, request, reload }: { team: DbTeam; userId: string; request: LogoRequest | null; reload: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pending = request?.status === "pending";

  async function send() {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const path = await uploadImage("logo-submissions", file, userId);
      const { error } = await supabase().rpc("request_logo_change", { p_team: team.id, p_logo_path: path });
      if (error) throw new Error(friendlyError(error.message));
      setFile(null);
      reload();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3 border-t border-white/10 pt-5">
      <h3 className="font-display text-xl font-bold uppercase">Team logo</h3>
      {pending && <Notice>Your new logo is waiting for admin approval. Sending another replaces it.</Notice>}
      {request?.status === "rejected" && <Notice tone="error">Your last logo wasn&apos;t approved.{request.review_note && <> Reason: {request.review_note}</>}</Notice>}
      <LogoPicker file={file} onChange={setFile} label={team.logo_url ? "Send a new logo" : "Add a logo"} />
      {error && <Notice tone="error">{error}</Notice>}
      {file && <button type="button" onClick={send} disabled={busy} className={buttonClass}>{busy ? "Uploading…" : "Send for approval"}</button>}
    </div>
  );
}
