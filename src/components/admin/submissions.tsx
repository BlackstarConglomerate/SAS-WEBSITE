"use client";

import { useCallback, useEffect, useState } from "react";
import { TeamCrest } from "@/components/forms";
import { publishLogo, signedUrls } from "@/lib/supabase/uploads";
import { Msg, Panel, btn, btnDanger, confirmAction, input, niceError, sb, useAction, useData, ukDateTime } from "./kit";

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

export { Thumbs };
