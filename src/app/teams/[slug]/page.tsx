import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Crest, Empty, LiveMatchCard, Loading } from "@/components/live";
import { FormPill, SectionHeading } from "@/components/ui";
import { teamHonours } from "@/lib/honours";
import { playerHref } from "@/lib/links";
import { getCurrentSeason, getDivisions, getTeamBySlug, getTeamMatches, getTeamPlayers, getTeamSquad, type LiveMatch, type LivePlayer } from "@/lib/live";
import { teams } from "@/lib/data";

/** Known teams get a prebuilt page shell; teams added later render on first visit. */
export function generateStaticParams() {
  return teams.map((t) => ({ slug: t.id }));
}

export async function generateMetadata({ params }: PageProps<"/teams/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const name = teams.find((t) => t.id === slug)?.name;
  return { title: name ?? "Team" };
}

export default function TeamPage({ params }: PageProps<"/teams/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 pt-10"><Loading label="Loading team…" /></div>}>
      {params.then(({ slug }) => <Team slug={decodeURIComponent(slug)} />)}
    </Suspense>
  );
}

type Result = "W" | "D" | "L";

/** The team's result in a played match, from its own side. */
function resultFor(m: LiveMatch, teamId: string): { r: Result; gf: number; ga: number } | null {
  if (m.status !== "played" || m.home_score == null || m.away_score == null) return null;
  const home = m.home.id === teamId;
  const gf = home ? m.home_score : m.away_score;
  const ga = home ? m.away_score : m.home_score;
  return { r: gf > ga ? "W" : gf < ga ? "L" : "D", gf, ga };
}

async function Team({ slug }: { slug: string }) {
  const [found, season] = await Promise.all([getTeamBySlug(slug), getCurrentSeason()]);
  const honours = teamHonours(slug);
  // Past champions that no longer play in the league (Reality, for example) keep a trophy page.
  const past = teams.find((t) => t.id === slug);
  const team = found ?? (past && honours.length > 0 ? { id: "", name: past.name, slug: past.id, short_name: past.short, logo_url: past.logo ?? null } : null);
  if (!team) notFound();

  const [matches, players, divisions, members] = season && found
    ? await Promise.all([getTeamMatches(season.id, team.id), getTeamPlayers(season.id, team.id), getDivisions(season.id), getTeamSquad(team.id)])
    : found
      ? [[], [], [], await getTeamSquad(found.id)]
      : [[], [], [], []];

  // Every registered member, with their stats where they have some, plus anyone with stats for the team who isn't registered.
  const statsByName = new Map(players.map((p) => [p.player_name.trim().toLowerCase(), p]));
  const squad: { name: string; stats: LivePlayer | null }[] = [
    ...members.map((m) => ({ name: m.display_name, stats: statsByName.get(m.display_name.trim().toLowerCase()) ?? null })),
    ...players.filter((p) => !members.some((m) => m.display_name.trim().toLowerCase() === p.player_name.trim().toLowerCase())).map((p) => ({ name: p.player_name, stats: p })),
  ].sort((a, b) => Number(b.stats?.points ?? -1) - Number(a.stats?.points ?? -1) || a.name.localeCompare(b.name));

  const played = matches.map((m) => resultFor(m, team.id)).filter((r) => r !== null);
  const record = {
    played: played.length,
    won: played.filter((r) => r.r === "W").length,
    drawn: played.filter((r) => r.r === "D").length,
    lost: played.filter((r) => r.r === "L").length,
    gf: played.reduce((n, r) => n + r.gf, 0),
    ga: played.reduce((n, r) => n + r.ga, 0),
  };
  const form = played.slice(-5);
  const upcoming = matches.filter((m) => m.status === "scheduled" || m.status === "postponed");
  const results = matches.filter((m) => m.status === "played" || m.status === "cancelled").reverse();
  const division = divisions.find((d) => d.standings.some((r) => r.team_id === team.id));
  const standing = division?.standings.find((r) => r.team_id === team.id);
  const top = players.slice(0, 3);

  const tiles: [string, number | string][] = [
    ["Played", record.played],
    ["Won", record.won],
    ["Drawn", record.drawn],
    ["Lost", record.lost],
    ["Goals for", record.gf],
    ["Goals against", record.ga],
    ["Goal difference", record.gf - record.ga > 0 ? `+${record.gf - record.ga}` : record.gf - record.ga],
  ];

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-navy-800 via-navy-900 to-navy-950">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-pink-500/20 blur-3xl" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:py-14">
          <Crest team={team} size={112} />
          <div className="min-w-0">
            <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-pink-400">{season ? `${season.game} · ${season.name}` : "Team"}</p>
            <h1 className="font-display mt-2 text-4xl font-extrabold uppercase sm:text-5xl">{team.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-white/75">
              {standing && division && (
                <Link href={`/league-table#${division.id}`} className="hover:text-pink-400">
                  {ordinal(standing.position)} in {division.name} · {standing.points} pts
                </Link>
              )}
              {honours.length > 0 && (
                <span className="text-gold-400">
                  {honours.length} {honours.length === 1 ? "trophy" : "trophies"}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 pt-10">
        {!found && <Empty>{team.name} are not in the league this season. Their trophies stay on record below.</Empty>}

        {found && (
        <section>
          <SectionHeading title="Season record" />
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {tiles.map(([label, value]) => (
              <div key={label} className="rounded-lg border border-white/10 bg-navy-900 p-4">
                <dt className="text-[11px] uppercase tracking-wider text-white/60">{label}</dt>
                <dd className="font-display mt-1 text-3xl font-extrabold">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-white/70">
            <span className="font-display font-semibold uppercase tracking-wide">Form</span>
            {form.length > 0 ? (
              <>
                <span className="flex gap-1">{form.map((r, i) => <FormPill key={i} r={r.r} />)}</span>
                <span className="text-white/50">Last {form.length}, most recent on the right</span>
              </>
            ) : (
              <span className="text-white/50">No results yet this season</span>
            )}
          </div>
          <p className="mt-2 text-xs text-white/50">All competitions this season, from published results.</p>
        </section>
        )}

        <section>
          <SectionHeading title="Trophies" href="/past-winners" linkLabel="Past winners" />
          {honours.length > 0 ? (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {honours.map((h) => (
                <li key={`${h.season}-${h.title}`} className="flex items-center gap-4 rounded-lg border border-gold-400/30 bg-gradient-to-br from-navy-800 to-navy-900 p-4">
                  <span aria-hidden className="text-3xl">🏆</span>
                  <div>
                    <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-gold-400">Season {h.season}</p>
                    <p className="font-display text-xl font-bold uppercase">{h.title}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No trophies yet. Season 6 is their chance.</Empty>
          )}
        </section>

        {top.length > 0 && (
          <section>
            <SectionHeading title="Top players" href="/leaderboards" linkLabel="Leaderboards" />
            <ol className="grid gap-3 sm:grid-cols-3">
              {top.map((p, i) => (
                <li key={p.id}>
                  <Link href={playerHref(p.player_name)} className="flex items-center gap-4 rounded-lg border border-white/10 bg-navy-900 p-4 hover:border-pink-500">
                    <span className="font-display text-3xl font-extrabold text-pink-400">{i + 1}</span>
                    <div className="min-w-0">
                      <p className="font-display truncate text-xl font-extrabold uppercase">{p.player_name}</p>
                      <p className="text-sm text-white/65">{Number(p.points)} pts · {p.goals} goals · {p.assists} assists</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}

        {found && (
        <>
        <section>
          <SectionHeading title={squad.length > 0 ? `Squad (${squad.length})` : "Squad"} />
          {squad.length > 0 ? (
            <div className="overflow-x-auto rounded-lg border border-white/10 bg-navy-900">
              <table className="w-full min-w-[560px] text-sm">
                <caption className="sr-only">{team.name} squad stats this season</caption>
                <thead>
                  <tr className="font-display border-b border-white/10 bg-navy-800 text-left text-xs uppercase tracking-wider text-white/60">
                    <th scope="col" className="px-3 py-2.5">Player</th>
                    <th scope="col" className="px-2 py-2.5 text-center">Pos</th>
                    <th scope="col" className="px-2 py-2.5 text-center">Apps</th>
                    <th scope="col" className="px-2 py-2.5 text-center">Goals</th>
                    <th scope="col" className="px-2 py-2.5 text-center">Assists</th>
                    <th scope="col" className="px-2 py-2.5 text-center">Rating</th>
                    <th scope="col" className="px-3 py-2.5 text-center">Points</th>
                  </tr>
                </thead>
                <tbody>
                  {squad.map(({ name, stats: p }) => (
                    <tr key={name} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
                      <th scope="row" className="px-3 py-2.5 text-left font-semibold">
                        <Link href={playerHref(name)} className="hover:text-pink-400 hover:underline">{name}</Link>
                      </th>
                      <td className="px-2 py-2.5 text-center text-white/70">{p?.position ?? "-"}</td>
                      <td className="px-2 py-2.5 text-center text-white/70">{p?.appearances ?? 0}</td>
                      <td className="px-2 py-2.5 text-center text-white/70">{p?.goals ?? 0}</td>
                      <td className="px-2 py-2.5 text-center text-white/70">{p?.assists ?? 0}</td>
                      <td className="px-2 py-2.5 text-center text-white/70">{p?.avg_rating ?? "-"}</td>
                      <td className="px-3 py-2.5 text-center font-bold">{p ? Number(p.points) : 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty>No registered players on this team yet.</Empty>
          )}
        </section>

        <section>
          <SectionHeading title="Upcoming fixtures" href="/fixtures" linkLabel="All fixtures" />
          {upcoming.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">{upcoming.map((m) => <LiveMatchCard key={m.id} m={m} />)}</div>
          ) : (
            <Empty>No upcoming fixtures have been published.</Empty>
          )}
        </section>

        <section>
          <SectionHeading title="Results" />
          {results.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">{results.map((m) => <LiveMatchCard key={m.id} m={m} />)}</div>
          ) : (
            <Empty>No results have been published yet.</Empty>
          )}
        </section>
        </>
        )}
      </div>
    </>
  );
}

function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
