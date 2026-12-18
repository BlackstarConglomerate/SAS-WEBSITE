"use client";

import { useCallback, useEffect, useState } from "react";
import { TeamCrest } from "@/components/forms";
import { defaultRules, linePoints, ruleLabels, type ScoringRules, type StatLine } from "@/lib/points";
import { publishLogo, signedUrls } from "@/lib/supabase/uploads";
import { L, Msg, Panel, SeasonSelect, btn, btnDanger, btnGhost, confirmAction, input, niceError, sb, useAction, useData, ukDateTime, type Season } from "./kit";

type Submission = {
  id: string;
  match_id: string;
  home_score: number;
  away_score: number;
  note: string | null;
  status: string;
  review_note: string | null;
  created_at: string;
  match: {
    competition: string;
    kickoff_at: string;
    status: string;
    home_team_id: string;
    away_team_id: string;
    home: { name: string } | null;
    away: { name: string } | null;
  } | null;
  submitter: { display_name: string } | null;
};
type Proof = { id: string; match_id: string; team_id: string; path: string };

/** Pictures in a private bucket, shown through short-lived links. */
function Thumbs({ bucket, paths, label }: { bucket: "stat-proofs" | "logo-submissions"; paths: string[]; label: string }) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const key = paths.join(",");
  useEffect(() => {
    signedUrls(bucket, key ? key.split(",") : []).then(setUrls, () => setUrls({}));
  }, [bucket, key]);
  if (paths.length === 0) return <p className="text-xs text-white/50">No {label} pictures.</p>;
  return (
    <ul className="flex flex-wrap gap-2">
      {paths.map((p, i) => (
        <li key={p}>
          {urls[p] ? (
            <a href={urls[p]} target="_blank" rel="noopener noreferrer" title={`Open ${label} picture ${i + 1}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={urls[p]} alt={`${label} picture ${i + 1}`} className="h-20 w-20 rounded border border-white/10 bg-black object-cover hover:border-pink-500" />
            </a>
          ) : (
            <span className="flex h-20 w-20 items-center justify-center rounded border border-white/10 text-xs text-white/50">…</span>
          )}
        </li>
      ))}
    </ul>
  );
}

export function ResultsPanel({ onChange }: { onChange?: () => void }) {
  const [status, setStatus] = useState("pending");
  const load = useCallback(
    () =>
      sb()
        .from("result_submissions")
        .select(
          "id, match_id, home_score, away_score, note, status, review_note, created_at, submitter:profiles!result_submissions_submitted_by_fkey(display_name), match:matches(competition, kickoff_at, status, home_team_id, away_team_id, home:teams!matches_home_team_id_fkey(name), away:teams!matches_away_team_id_fkey(name))",
        )
        .eq("status", status)
        .order("created_at", { ascending: status === "pending" })
        .limit(100),
    [status],
  );
  const [rows, error, reload] = useData<Submission[]>(load as never);
  const matchIds = (rows ?? []).map((r) => r.match_id).join(",");
  const [proofs, setProofs] = useState<Proof[]>([]);
  useEffect(() => {
    if (!matchIds) return;
    sb().from("match_proofs").select("id, match_id, team_id, path").in("match_id", matchIds.split(",")).order("created_at").then(({ data }) => setProofs((data ?? []) as Proof[]));
  }, [matchIds]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const act = useAction(() => {
    reload();
    onChange?.();
  });

  const review = async (r: Submission, approve: boolean) => {
    const fixture = `${r.match?.home?.name} ${r.home_score} – ${r.away_score} ${r.match?.away?.name}`;
    if (!(await confirmAction(approve ? `Approve ${fixture}? It goes on the fixtures page and league table straight away.` : `Reject ${fixture}? The home manager sees your note and can submit again.`))) return;
    act.run(() => sb().rpc("review_result", { p_submission: r.id, p_approve: approve, p_note: notes[r.id]?.trim() || null }), approve ? `Approved: ${fixture}.` : "Result rejected.");
  };

  return (
    <Panel
      title="Submitted results"
      intro="Scores sent in by home managers, with the stat pictures both managers uploaded. Approving publishes the result."
      actions={
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className={`${input} w-auto`}>
          {["pending", "approved", "rejected"].map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
        </select>
      }
    >
      <Msg msg={act.msg} />
      {error && <Msg msg={{ tone: "error", text: error }} />}
      {rows && rows.length === 0 && <p className="text-sm text-white/65">No {status} results.</p>}
      <ul className="divide-y divide-white/5">
        {(rows ?? []).map((r) => {
          const m = r.match;
          const mine = (team: string | undefined) => proofs.filter((p) => p.match_id === r.match_id && p.team_id === team).map((p) => p.path);
          return (
            <li key={r.id} className="space-y-3 py-4">
              <div className="flex flex-wrap items-baseline gap-x-3">
                <p className="font-semibold">
                  {m?.home?.name} <span className="font-display mx-1 text-lg text-pink-300">{r.home_score} – {r.away_score}</span> {m?.away?.name}
                </p>
                <p className="text-sm text-white/60">{m?.competition} · kick-off {m && ukDateTime(m.kickoff_at)} · sent by {r.submitter?.display_name ?? "the home manager"} {ukDateTime(r.created_at)}</p>
              </div>
              {r.note && <p className="text-sm text-white/60">“{r.note}”</p>}
              {r.review_note && <p className="text-sm text-white/60">Admin note: {r.review_note}</p>}
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-white/60">{m?.home?.name} stat proof</p>
                  <Thumbs bucket="stat-proofs" paths={mine(m?.home_team_id)} label={m?.home?.name ?? "home"} />
                </div>
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-white/60">{m?.away?.name} stat proof</p>
                  <Thumbs bucket="stat-proofs" paths={mine(m?.away_team_id)} label={m?.away?.name ?? "away"} />
                </div>
              </div>
              {r.status === "pending" && (
                <div className="flex flex-wrap items-center gap-2">
                  <input aria-label="Note to the manager (optional)" placeholder="Note to the manager (optional)" value={notes[r.id] ?? ""} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} className={`${input} w-64`} />
                  <button className={btn} disabled={act.busy} onClick={() => review(r, true)}>Approve result</button>
                  <button className={btnDanger} disabled={act.busy} onClick={() => review(r, false)}>Reject</button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

type LogoReq = {
  id: string;
  team_id: string;
  logo_path: string;
  status: string;
  review_note: string | null;
  created_at: string;
  team: { name: string; short_name: string | null; logo_url: string | null } | null;
  profile: { display_name: string } | null;
};

export function LogoRequestsPanel({ onChange }: { onChange?: () => void }) {
  const load = useCallback(
    () =>
      sb()
        .from("logo_requests")
        .select("id, team_id, logo_path, status, review_note, created_at, team:teams(name, short_name, logo_url), profile:profiles!logo_requests_user_id_fkey(display_name)")
        .eq("status", "pending")
        .order("created_at"),
    [],
  );
  const [rows, error, reload] = useData<LogoReq[]>(load as never);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const act = useAction(() => {
    reload();
    onChange?.();
  });

  const review = async (r: LogoReq, approve: boolean) => {
    const name = r.team?.name ?? "this team";
    if (!(await confirmAction(approve ? `Use this logo for ${name}? It shows across the site straight away.` : `Reject the new logo for ${name}?`))) return;
    act.run(async () => {
      let url: string | null = null;
      if (approve) {
        try {
          url = await publishLogo(r.logo_path);
        } catch (e) {
          return { error: { message: `The logo couldn't be published: ${niceError((e as Error).message)}` } };
        }
      }
      return sb().rpc("review_logo_request", { p_request: r.id, p_approve: approve, p_note: notes[r.id]?.trim() || null, p_logo_url: url });
    }, approve ? `${name} has its new logo.` : "Logo rejected.");
  };

  if (!rows || rows.length === 0) return error ? <Msg msg={{ tone: "error", text: error }} /> : null;

  return (
    <Panel title="Logo changes" intro="New logos sent in by team managers.">
      <Msg msg={act.msg} />
      <ul className="divide-y divide-white/5">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-col gap-3 py-3 lg:flex-row lg:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-4">
              {r.team && <TeamCrest team={r.team} size={40} />}
              <span className="text-white/50">→</span>
              <Thumbs bucket="logo-submissions" paths={[r.logo_path]} label="new logo" />
              <div>
                <p className="font-semibold">{r.team?.name}</p>
                <p className="text-sm text-white/60">From {r.profile?.display_name ?? "the manager"} · {ukDateTime(r.created_at)}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input aria-label="Note (optional)" placeholder="Note (optional)" value={notes[r.id] ?? ""} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} className={`${input} w-48`} />
              <button className={btn} disabled={act.busy} onClick={() => review(r, true)}>Approve</button>
              <button className={btnDanger} disabled={act.busy} onClick={() => review(r, false)}>Reject</button>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

type StatSub = {
  id: string;
  match_id: string;
  team_id: string;
  status: string;
  review_note: string | null;
  created_at: string;
  team: { name: string } | null;
  submitter: { display_name: string } | null;
  match: { season_id: string; competition: string; kickoff_at: string; status: string; home_score: number | null; away_score: number | null; home: { name: string } | null; away: { name: string } | null } | null;
  lines: (StatLine & { id: string; player_name: string })[];
};

type LineEdit = {
  id: string;
  player_name: string;
  motm: boolean;
  goals: string;
  assists: string;
  clean_sheet: boolean;
  possession_won: string;
  possession_lost: string;
  rating: string;
  reason: string;
};
const lineNum = `${input} w-14 px-1.5 py-1 text-center`;
const editable = (r: StatSub) => r.status === "pending" || r.status === "approved";
const startEdit = (l: StatSub["lines"][number]): LineEdit => ({
  id: l.id,
  player_name: l.player_name,
  motm: l.motm,
  goals: String(l.goals),
  assists: String(l.assists),
  clean_sheet: l.clean_sheet,
  possession_won: String(l.possession_won),
  possession_lost: String(l.possession_lost),
  rating: String(l.rating),
  reason: "",
});
const editedLine = (e: LineEdit): StatLine => ({
  motm: e.motm,
  goals: Number(e.goals) || 0,
  assists: Number(e.assists) || 0,
  clean_sheet: e.clean_sheet,
  possession_won: Number(e.possession_won) || 0,
  possession_lost: Number(e.possession_lost) || 0,
  rating: Number(e.rating) || 0,
});

export function PlayerStatsApprovalsPanel({ onChange }: { onChange?: () => void }) {
  const [status, setStatus] = useState("pending");
  const load = useCallback(
    () =>
      sb()
        .from("stat_submissions")
        .select(
          "id, match_id, team_id, status, review_note, created_at, team:teams(name), submitter:profiles!stat_submissions_submitted_by_fkey(display_name), match:matches(season_id, competition, kickoff_at, status, home_score, away_score, home:teams!matches_home_team_id_fkey(name), away:teams!matches_away_team_id_fkey(name)), lines:stat_lines(id, player_name, motm, goals, assists, clean_sheet, possession_won, possession_lost, rating)",
        )
        .eq("status", status)
        .order("created_at", { ascending: status === "pending" })
        .limit(100),
    [status],
  );
  const [rows, error, reload] = useData<StatSub[]>(load as never);
  const loadRules = useCallback(() => sb().from("scoring_rules").select("*"), []);
  const [rules] = useData<(ScoringRules & { season_id: string })[]>(loadRules as never);
  const ruleFor = (seasonId?: string) => rules?.find((r) => r.season_id === seasonId) ?? defaultRules;
  const matchIds = (rows ?? []).map((r) => r.match_id).join(",");
  const [proofs, setProofs] = useState<Proof[]>([]);
  useEffect(() => {
    if (!matchIds) return;
    sb().from("match_proofs").select("id, match_id, team_id, path").in("match_id", matchIds.split(",")).order("created_at").then(({ data }) => setProofs((data ?? []) as Proof[]));
  }, [matchIds]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [lineEdit, setLineEdit] = useState<LineEdit | null>(null);
  const act = useAction(() => {
    reload();
    onChange?.();
  });

  const saveLine = async (r: StatSub) => {
    if (!lineEdit) return;
    const e = lineEdit;
    const ok = await act.run(
      () =>
        sb().rpc("admin_update_stat_line", {
          p_line: e.id,
          p_motm: e.motm,
          p_goals: Number(e.goals) || 0,
          p_assists: Number(e.assists) || 0,
          p_clean_sheet: e.clean_sheet,
          p_possession_won: Number(e.possession_won) || 0,
          p_possession_lost: Number(e.possession_lost) || 0,
          p_rating: Number(e.rating) || 0,
          p_reason: e.reason.trim() || null,
        }),
      r.status === "approved" ? `Saved ${e.player_name}. Their totals and the leaderboard are updated.` : `Saved ${e.player_name}.`,
    );
    if (ok) setLineEdit(null);
  };

  const review = async (r: StatSub, approve: boolean) => {
    const what = `${r.team?.name}'s player stats for ${r.match?.home?.name} v ${r.match?.away?.name}`;
    if (!(await confirmAction(approve ? `Approve ${what}? Player totals, points and the leaderboard update straight away.` : `Reject ${what}? The manager sees your note and can send them again.`))) return;
    act.run(() => sb().rpc("review_player_stats", { p_submission: r.id, p_approve: approve, p_note: notes[r.id]?.trim() || null }), approve ? "Approved. The leaderboard is updated." : "Player stats rejected.");
  };

  return (
    <Panel
      title="Player stats to approve"
      intro="Each manager sends their own players' stats for a fixture, including possession won and lost. Check them against the stat pictures, then approve to add the points. Use Edit to correct a player's line before or after approving; approved changes update their totals and the leaderboard straight away."
      actions={
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className={`${input} w-auto`}>
          {["pending", "approved", "rejected", "replaced"].map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
        </select>
      }
    >
      <Msg msg={act.msg} />
      {error && <Msg msg={{ tone: "error", text: error }} />}
      {rows && rows.length === 0 && <p className="text-sm text-white/65">No {status} player stats.</p>}
      <ul className="divide-y divide-white/5">
        {(rows ?? []).map((r) => {
          const m = r.match;
          const rule = ruleFor(m?.season_id);
          return (
            <li key={r.id} className="space-y-3 py-4">
              <div className="flex flex-wrap items-baseline gap-x-3">
                <p className="font-semibold"><span className="text-pink-300">{r.team?.name}</span> in {m?.home?.name} {m?.status === "played" ? `${m.home_score} – ${m.away_score}` : "v"} {m?.away?.name}</p>
                <p className="text-sm text-white/60">{m?.competition} · {m && ukDateTime(m.kickoff_at)} · sent by {r.submitter?.display_name ?? "the manager"} {ukDateTime(r.created_at)}</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-white/60">
                      <th className="py-1 pr-2">Player</th><th className="px-1 text-center">MOTM</th><th className="px-1 text-center">G</th><th className="px-1 text-center">A</th><th className="px-1 text-center">CS</th><th className="px-1 text-center">Won</th><th className="px-1 text-center">Lost</th><th className="px-1 text-center">Rating</th><th className="px-1 text-center">Points</th>{editable(r) && <th className="sr-only">Edit</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {r.lines.map((l) =>
                      lineEdit?.id === l.id ? (
                        <tr key={l.id} className="border-b border-pink-500/40 bg-pink-500/5">
                          <td className="py-1 pr-2 font-semibold">{l.player_name}</td>
                          <td className="px-1 text-center"><input type="checkbox" aria-label="Man of the Match" checked={lineEdit.motm} onChange={(e) => setLineEdit({ ...lineEdit, motm: e.target.checked })} className="h-4 w-4 accent-pink-500" /></td>
                          <td className="px-1 text-center"><input type="number" min={0} max={30} aria-label="Goals" value={lineEdit.goals} onChange={(e) => setLineEdit({ ...lineEdit, goals: e.target.value })} className={lineNum} /></td>
                          <td className="px-1 text-center"><input type="number" min={0} max={30} aria-label="Assists" value={lineEdit.assists} onChange={(e) => setLineEdit({ ...lineEdit, assists: e.target.value })} className={lineNum} /></td>
                          <td className="px-1 text-center"><input type="checkbox" aria-label="Clean sheet" checked={lineEdit.clean_sheet} onChange={(e) => setLineEdit({ ...lineEdit, clean_sheet: e.target.checked })} className="h-4 w-4 accent-pink-500" /></td>
                          <td className="px-1 text-center"><input type="number" min={0} max={200} aria-label="Possession won" value={lineEdit.possession_won} onChange={(e) => setLineEdit({ ...lineEdit, possession_won: e.target.value })} className={lineNum} /></td>
                          <td className="px-1 text-center"><input type="number" min={0} max={200} aria-label="Possession lost" value={lineEdit.possession_lost} onChange={(e) => setLineEdit({ ...lineEdit, possession_lost: e.target.value })} className={lineNum} /></td>
                          <td className="px-1 text-center"><input type="number" min={0} max={10} step={0.1} aria-label="Rating" value={lineEdit.rating} onChange={(e) => setLineEdit({ ...lineEdit, rating: e.target.value })} className={lineNum} /></td>
                          <td className="font-display px-1 text-center font-bold text-pink-300">{linePoints(editedLine(lineEdit), rule)}</td>
                          <td className="whitespace-nowrap pl-1 text-right">
                            <input aria-label="Reason for change (optional)" placeholder="Reason (optional)" value={lineEdit.reason} onChange={(e) => setLineEdit({ ...lineEdit, reason: e.target.value })} className={`${input} mr-1 w-36 px-1.5 py-1`} maxLength={300} />
                            <button className={btn} disabled={act.busy} onClick={() => saveLine(r)}>Save</button>{" "}
                            <button className={btnGhost} onClick={() => setLineEdit(null)}>Cancel</button>
                          </td>
                        </tr>
                      ) : (
                      <tr key={l.id} className="border-b border-white/5">
                        <td className="py-1 pr-2 font-semibold">{l.player_name}</td>
                        <td className="px-1 text-center">{l.motm ? "★" : ""}</td>
                        <td className="px-1 text-center">{l.goals}</td>
                        <td className="px-1 text-center">{l.assists}</td>
                        <td className="px-1 text-center">{l.clean_sheet ? "✓" : ""}</td>
                        <td className="px-1 text-center">{l.possession_won}</td>
                        <td className="px-1 text-center">{l.possession_lost}</td>
                        <td className="px-1 text-center">{Number(l.rating).toFixed(1)}</td>
                        <td className="font-display px-1 text-center font-bold text-pink-300">{linePoints(l, rule)}</td>
                        {editable(r) && (
                          <td className="pl-1 text-right">
                            <button className={btnGhost} disabled={act.busy} onClick={() => setLineEdit(startEdit(l))}>Edit</button>
                          </td>
                        )}
                      </tr>
                      ),
                    )}
                  </tbody>
                </table>
              </div>
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-white/60">{r.team?.name} stat proof</p>
                <Thumbs bucket="stat-proofs" paths={proofs.filter((p) => p.match_id === r.match_id && p.team_id === r.team_id).map((p) => p.path)} label={r.team?.name ?? "team"} />
              </div>
              {r.review_note && <p className="text-sm text-white/60">Admin note: {r.review_note}</p>}
              {r.status === "pending" && (
                <div className="flex flex-wrap items-center gap-2">
                  <input aria-label="Note to the manager (optional)" placeholder="Note to the manager (optional)" value={notes[r.id] ?? ""} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} className={`${input} w-64`} />
                  <button className={btn} disabled={act.busy} onClick={() => review(r, true)}>Approve stats</button>
                  <button className={btnDanger} disabled={act.busy} onClick={() => review(r, false)}>Reject</button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

export function ScoringRulesPanel({ seasons }: { seasons: Season[] }) {
  const [seasonId, setSeasonId] = useState((seasons.find((s) => s.is_current) ?? seasons[0])?.id ?? "");
  const load = useCallback(() => sb().from("scoring_rules").select("*").eq("season_id", seasonId).maybeSingle(), [seasonId]);
  const [saved, error, reload] = useData<ScoringRules & { season_id: string }>(load as never);
  const [draft, setDraft] = useState<ScoringRules | null>(null);
  const act = useAction(() => {
    reload();
    setDraft(null);
  });
  const current = draft ?? saved ?? defaultRules;
  const example: StatLine = { motm: true, goals: 2, assists: 1, clean_sheet: false, possession_won: 3, possession_lost: 2, rating: 8.5 };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    act.run(() => sb().from("scoring_rules").upsert({ season_id: seasonId, ...draft }), "Points rules saved. Every player's points for this season have been recalculated.");
  };

  return (
    <Panel title="Points rules" intro="How player points are worked out from each fixture. Changing them recalculates the whole season." actions={<SeasonSelect seasons={seasons} value={seasonId} onChange={(v) => { setSeasonId(v); setDraft(null); }} />}>
      <Msg msg={act.msg} />
      {error && <Msg msg={{ tone: "error", text: error }} />}
      <form onSubmit={save} className="space-y-3">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {ruleLabels.map((r) => (
            <L key={r.key} label={r.label}>
              <input type="number" step={0.5} min={-50} max={50} required value={current[r.key]} onChange={(e) => setDraft({ ...current, [r.key]: Number(e.target.value) })} className={input} />
              <span className="mt-1 block text-[11px] font-normal normal-case tracking-normal text-white/50">{r.hint}</span>
            </L>
          ))}
        </div>
        <p className="text-sm text-white/60">
          Example: Man of the Match, 2 goals, 1 assist, 3 possessions won, 2 lost and a rating of 8.5 scores <strong className="text-pink-300">{linePoints(example, current)}</strong> points.
        </p>
        <button className={btn} disabled={act.busy || !draft}>Save points rules</button>
      </form>
    </Panel>
  );
}

export { Thumbs };
