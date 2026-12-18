import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Empty, Loading, TeamLabel } from "@/components/live";
import { SectionHeading } from "@/components/ui";
import { playerAwards, playerImage } from "@/lib/data";
import { honoursName, playerHonours } from "@/lib/honours";
import { getCurrentSeason, getMatchesById, getPlayerRecord } from "@/lib/live";

const decode = (v: string) => {
  try {
    return decodeURIComponent(v).trim();
  } catch {
    return v.trim();
  }
};

/** Award winners get a prebuilt page shell; every other player renders on first visit. */
export function generateStaticParams() {
  return [...new Set(playerAwards.flatMap((r) => r.winners))].map((name) => ({ name }));
}

export async function generateMetadata({ params }: PageProps<"/players/[name]">): Promise<Metadata> {
  const { name } = await params;
  return { title: decode(name).slice(0, 60) || "Player" };
}

export default function PlayerPage({ params }: PageProps<"/players/[name]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 pt-10"><Loading label="Loading player…" /></div>}>
      {params.then(({ name }) => <Player name={decode(name)} />)}
    </Suspense>
  );
}

const ukDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Europe/London" });
const num = (v: number | string | null | undefined) => Number(v ?? 0);
const oneDp = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

async function Player({ name }: { name: string }) {
  if (!name || name.length > 60) notFound();
  const [record, current] = await Promise.all([getPlayerRecord(name), getCurrentSeason()]);
  const honours = playerHonours(name);
  if (record.seasons.length === 0 && record.matches.length === 0 && honours.length === 0) notFound();

  const matchDetails = await getMatchesById(record.matches.map((m) => m.match_id));
  const seasons = [...record.seasons].sort((a, b) => (a.season?.id === current?.id ? -1 : b.season?.id === current?.id ? 1 : (b.season?.name ?? "").localeCompare(a.season?.name ?? "")));
  const latest = seasons[0];
  const displayName = latest?.player_name ?? honoursName(name) ?? name;
  const team = latest?.team ?? null;
  const image = playerImage(displayName);

  const apps = seasons.reduce((n, s) => n + num(s.appearances), 0);
  const ratingTotal = seasons.reduce((n, s) => n + num(s.avg_rating) * num(s.appearances), 0);
  const totals: [string, string | number][] = [
    ["Appearances", apps],
    ["Goals", seasons.reduce((n, s) => n + num(s.goals), 0)],
    ["Assists", seasons.reduce((n, s) => n + num(s.assists), 0)],
    ["Clean sheets", seasons.reduce((n, s) => n + num(s.clean_sheets), 0)],
    ["Man of the Match", seasons.reduce((n, s) => n + num(s.motm), 0)],
    ["Avg rating", apps > 0 && ratingTotal > 0 ? (ratingTotal / apps).toFixed(1) : "-"],
    ["Possession won", seasons.reduce((n, s) => n + num(s.possession_won), 0)],
    ["Possession lost", seasons.reduce((n, s) => n + num(s.possession_lost), 0)],
    ["Points", oneDp(seasons.reduce((n, s) => n + num(s.points), 0))],
  ];
  const competitions = record.competitions.filter((c) => c.season_id === current?.id).sort((a, b) => a.competition.localeCompare(b.competition));

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-navy-800 via-navy-900 to-navy-950">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-pink-500/20 blur-3xl" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:py-14">
          <div className="relative h-36 w-28 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-navy-800">
            {image ? (
              <Image src={image} alt={displayName} fill sizes="112px" className="object-cover object-top" />
            ) : (
              <span className="font-display absolute inset-0 flex items-center justify-center text-5xl font-extrabold text-white/15">{displayName.slice(0, 2).toUpperCase()}</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-pink-400">{latest?.position ? `Player · ${latest.position}` : "Player"}</p>
            <h1 className="font-display mt-2 break-words text-4xl font-extrabold uppercase sm:text-5xl">{displayName}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-white/75">
              {team && <TeamLabel team={team} size={26} />}
              {honours.length > 0 && <span className="text-gold-400">{honours.length} {honours.length === 1 ? "award" : "awards"}</span>}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 pt-10">
        <section>
          <SectionHeading title="Total stats" href="/leaderboards" linkLabel="Leaderboards" />
          {seasons.length > 0 ? (
            <>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {totals.map(([label, value]) => (
                  <div key={label} className={`rounded-lg border bg-navy-900 p-4 ${label === "Points" ? "border-pink-500" : "border-white/10"}`}>
                    <dt className="text-[11px] uppercase tracking-wider text-white/60">{label}</dt>
                    <dd className={`font-display mt-1 text-3xl font-extrabold ${label === "Points" ? "text-pink-400" : ""}`}>{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-2 text-xs text-white/50">{seasons.length > 1 ? `All ${seasons.length} seasons on the website, from published stats.` : `${latest?.season?.name ?? "This season"}, from published stats.`}</p>
            </>
          ) : (
            <Empty>No stats on the website yet. Stats show here once this player features in an approved match.</Empty>
          )}
        </section>

        {seasons.length > 1 && (
          <section>
            <SectionHeading title="By season" />
            <StatTable
              caption={`${displayName} stats by season`}
              first="Season"
              rows={seasons.map((s) => ({ ...s, key: s.id, label: s.season?.name ?? "-", team: s.team?.name }))}
            />
          </section>
        )}

        {competitions.length > 0 && (
          <section>
            <SectionHeading title="By competition" />
            <StatTable caption={`${displayName} stats by competition this season`} first="Competition" rows={competitions.map((c) => ({ ...c, key: c.competition, label: c.competition }))} />
          </section>
        )}

        {record.matches.length > 0 && (
          <section>
            <SectionHeading title="Recent matches" href="/fixtures" linkLabel="Fixtures & results" />
            <div className="overflow-x-auto rounded-lg border border-white/10 bg-navy-900">
              <table className="w-full min-w-[640px] text-sm">
                <caption className="sr-only">{displayName} recent matches</caption>
                <thead>
                  <tr className="font-display border-b border-white/10 bg-navy-800 text-left text-xs uppercase tracking-wider text-white/60">
                    <th scope="col" className="px-3 py-2.5">Date</th>
                    <th scope="col" className="px-2 py-2.5">Opponent</th>
                    <th scope="col" className="px-2 py-2.5 text-center">Score</th>
                    <th scope="col" className="px-2 py-2.5 text-center">Goals</th>
                    <th scope="col" className="px-2 py-2.5 text-center">Assists</th>
                    <th scope="col" className="px-2 py-2.5 text-center">Rating</th>
                    <th scope="col" className="px-3 py-2.5 text-center">Points</th>
                  </tr>
                </thead>
                <tbody>
                  {record.matches.map((l) => {
                    const m = matchDetails.find((x) => x.id === l.match_id);
                    const home = m?.home.id === l.team_id;
                    const opp = m ? (home ? m.away : m.home) : null;
                    return (
                      <tr key={l.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
                        <td className="px-3 py-2.5 text-white/70">
                          {ukDate(l.kickoff_at)}
                          <span className="block text-[11px] uppercase tracking-wider text-white/45">{l.competition}</span>
                        </td>
                        <td className="px-2 py-2.5">
                          {opp ? <TeamLabel team={opp} size={22} /> : "-"}
                          {l.motm && <span className="mt-1 inline-block rounded bg-gold-400/15 px-1.5 text-[10px] font-bold uppercase tracking-wider text-gold-400">MOTM</span>}
                        </td>
                        <td className="px-2 py-2.5 text-center text-white/80">
                          {m?.home_score != null && m.away_score != null ? (home ? `${m.home_score}-${m.away_score}` : `${m.away_score}-${m.home_score}`) : "-"}
                        </td>
                        <td className="px-2 py-2.5 text-center text-white/70">{l.goals}</td>
                        <td className="px-2 py-2.5 text-center text-white/70">{l.assists}</td>
                        <td className="px-2 py-2.5 text-center text-white/70">{l.rating ?? "-"}</td>
                        <td className="px-3 py-2.5 text-center font-bold">{oneDp(num(l.points))}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section>
          <SectionHeading title="Awards" href="/past-winners#player-awards" linkLabel="Past winners" />
          {honours.length > 0 ? (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {honours.map((h) => (
                <li key={`${h.season}-${h.title}`} className="flex items-center gap-4 rounded-lg border border-gold-400/30 bg-gradient-to-br from-navy-800 to-navy-900 p-4">
                  <span aria-hidden className="text-3xl">🏅</span>
                  <div>
                    <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-gold-400">Season {h.season}</p>
                    <p className="font-display text-xl font-bold uppercase">{h.title}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No individual awards yet.</Empty>
          )}
        </section>

        <p className="text-center">
          <Link href="/leaderboards" className="font-display inline-block rounded border border-white/25 px-5 py-2.5 font-semibold uppercase tracking-wide hover:border-white">← Back to leaderboards</Link>
        </p>
      </div>
    </>
  );
}

type StatRow = { key: string; label: string; team?: string; appearances: number; goals: number; assists: number; clean_sheets: number; motm: number; avg_rating: number | null; points: number | string };

function StatTable({ caption, first, rows }: { caption: string; first: string; rows: StatRow[] }) {
  const withTeam = rows.some((r) => r.team);
  return (
    <div className="overflow-x-auto rounded-lg border border-white/10 bg-navy-900">
      <table className="w-full min-w-[560px] text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="font-display border-b border-white/10 bg-navy-800 text-left text-xs uppercase tracking-wider text-white/60">
            <th scope="col" className="px-3 py-2.5">{first}</th>
            {withTeam && <th scope="col" className="px-2 py-2.5">Team</th>}
            <th scope="col" className="px-2 py-2.5 text-center">Apps</th>
            <th scope="col" className="px-2 py-2.5 text-center">Goals</th>
            <th scope="col" className="px-2 py-2.5 text-center">Assists</th>
            <th scope="col" className="px-2 py-2.5 text-center">Clean sheets</th>
            <th scope="col" className="px-2 py-2.5 text-center">MOTM</th>
            <th scope="col" className="px-2 py-2.5 text-center">Rating</th>
            <th scope="col" className="px-3 py-2.5 text-center">Points</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="border-b border-white/5 last:border-0">
              <th scope="row" className="px-3 py-2.5 text-left font-semibold">{r.label}</th>
              {withTeam && <td className="px-2 py-2.5 text-white/70">{r.team ?? "-"}</td>}
              <td className="px-2 py-2.5 text-center text-white/70">{r.appearances}</td>
              <td className="px-2 py-2.5 text-center text-white/70">{r.goals}</td>
              <td className="px-2 py-2.5 text-center text-white/70">{r.assists}</td>
              <td className="px-2 py-2.5 text-center text-white/70">{r.clean_sheets}</td>
              <td className="px-2 py-2.5 text-center text-white/70">{r.motm}</td>
              <td className="px-2 py-2.5 text-center text-white/70">{r.avg_rating ?? "-"}</td>
              <td className="px-3 py-2.5 text-center font-bold">{oneDp(num(r.points))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
