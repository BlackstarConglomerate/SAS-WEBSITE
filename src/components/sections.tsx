import Image from "next/image";
import Link from "next/link";
import { getCompetitionPlayers, getCurrentSeason, getDivisions, getMatches, getPlayers } from "@/lib/live";
import { playerImage } from "@/lib/data";
import { playerHref } from "@/lib/links";
import LeaderboardTable from "./LeaderboardTable";
import { Empty, LiveMatchCard, StandingsTable, TeamLabel } from "./live";
import { SectionHeading } from "./ui";

const noSeason = <Empty>The season hasn&apos;t started yet. Check back soon.</Empty>;

export async function SeasonName() {
  const s = await getCurrentSeason();
  return <>{s ? `${s.game} · ${s.name}` : "EA SPORTS FC 27"}</>;
}

export async function PointsRule() {
  const s = await getCurrentSeason();
  if (!s) return null;
  return (
    <>
      {s.points_win} points for a win, {s.points_draw} for a draw{s.points_loss ? `, ${s.points_loss} for a loss` : ""}. Ties are split by goal difference, then goals scored.
    </>
  );
}

export async function AllTables() {
  const s = await getCurrentSeason();
  if (!s) return noSeason;
  const divisions = await getDivisions(s.id);
  if (divisions.length === 0) return <Empty>No divisions have been set up for {s.name} yet.</Empty>;
  return (
    <div className="space-y-12">
      {divisions.map((d) => (
        <section key={d.id} id={d.id}>
          <SectionHeading title={d.name} />
          <StandingsTable division={d} />
        </section>
      ))}
    </div>
  );
}

export async function CompactTables({ limit = 6, max = 1 }: { limit?: number; max?: number }) {
  const s = await getCurrentSeason();
  if (!s) return noSeason;
  const divisions = (await getDivisions(s.id)).slice(0, max);
  if (divisions.length === 0) return <Empty>The league table appears here once divisions are set up.</Empty>;
  return (
    <div className={`grid gap-8 ${max > 1 ? "lg:grid-cols-2" : ""}`}>
      {divisions.map((d) => (
        <div key={d.id}>
          <SectionHeading title={d.name} />
          <StandingsTable division={d} compact limit={limit} />
        </div>
      ))}
    </div>
  );
}

export async function MatchList({ which, limit, cols = "md:grid-cols-2 lg:grid-cols-3" }: { which: "upcoming" | "results"; limit?: number; cols?: string }) {
  const s = await getCurrentSeason();
  if (!s) return noSeason;
  const matches = await getMatches(s.id, which, limit);
  if (matches.length === 0) return <Empty>{which === "upcoming" ? "No upcoming fixtures have been published." : "No results have been published yet."}</Empty>;
  return <div className={`grid gap-3 ${cols}`}>{matches.map((m) => <LiveMatchCard key={m.id} m={m} />)}</div>;
}

export async function HomeMatches() {
  const s = await getCurrentSeason();
  if (!s) return noSeason;
  const [up, res] = await Promise.all([getMatches(s.id, "upcoming", 2), getMatches(s.id, "results", 2)]);
  if (up.length + res.length === 0) return <Empty>Fixtures and results appear here once they&apos;re published.</Empty>;
  return <div className="grid gap-3 sm:grid-cols-2">{[...up, ...res].map((m) => <LiveMatchCard key={m.id} m={m} />)}</div>;
}

export async function Leaderboard() {
  const s = await getCurrentSeason();
  if (!s) return noSeason;
  const [players, byCompetition] = await Promise.all([getPlayers(s.id), getCompetitionPlayers(s.id)]);
  if (players.length === 0) return <Empty>Player stats appear here once the first results are in.</Empty>;
  const withImage = (list: typeof players) => list.map((p) => ({ ...p, image: playerImage(p.player_name) ?? null }));
  return (
    <LeaderboardTable
      players={withImage(players)}
      competitions={Object.entries(byCompetition).sort(([a], [b]) => a.localeCompare(b)).map(([name, list]) => ({ name, players: withImage(list) }))}
    />
  );
}

export async function FeaturedPlayers() {
  const s = await getCurrentSeason();
  const players = s ? (await getPlayers(s.id)).slice(0, 4) : [];
  if (players.length === 0) return <Empty>Featured players appear here once the first stats are in.</Empty>;
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {players.map((p) => {
        const img = playerImage(p.player_name);
        return (
          <Link key={p.id} href={playerHref(p.player_name)} className="group relative block aspect-[3/4] overflow-hidden rounded-lg border border-white/10 bg-navy-900">
            {img ? (
              <Image src={img} alt={p.player_name} fill sizes="(min-width: 768px) 300px, 50vw" className="object-cover object-top transition duration-500 group-hover:scale-105" />
            ) : (
              <span className="font-display absolute inset-0 flex items-center justify-center text-7xl font-extrabold text-white/10">{p.player_name.slice(0, 2).toUpperCase()}</span>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-3">
              <p className="truncate text-xs uppercase tracking-wider text-pink-400">{p.team?.name}</p>
              <p className="font-display text-2xl font-extrabold uppercase leading-none">{p.player_name}</p>
              <p className="mt-1 text-xs text-white/70">{Number(p.points) > 0 && <>{p.points} pts · </>}{p.goals} goals · {p.assists} assists</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export async function TopScorers() {
  const s = await getCurrentSeason();
  const players = s ? (await getPlayers(s.id)).slice(0, 5) : [];
  if (players.length === 0) return <Empty>Top scorers appear here once the first stats are in.</Empty>;
  return (
    <ol className="divide-y divide-white/5 rounded-lg border border-white/10 bg-navy-900">
      {players.map((p, i) => (
        <li key={p.id} className="flex items-center gap-4 px-4 py-3">
          <span className="font-display w-6 text-xl font-extrabold text-pink-400">{i + 1}</span>
          <Link href={playerHref(p.player_name)} className="font-semibold hover:text-pink-400 hover:underline">{p.player_name}</Link>
          <span className="hidden text-sm text-white/60 sm:block"><TeamLabel team={p.team} size={20} /></span>
          <span className="font-display ml-auto text-2xl font-bold">{p.goals}</span>
        </li>
      ))}
    </ol>
  );
}
