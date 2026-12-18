import Image from "next/image";
import Link from "next/link";
import type { LiveDivision, LiveMatch, LiveStanding, LiveTeam } from "@/lib/live";
import { teamHref } from "@/lib/links";

export function Crest({ team, size = 26 }: { team: Pick<LiveTeam, "name" | "logo_url" | "short_name"> | null; size?: number }) {
  if (team?.logo_url) {
    return <Image src={team.logo_url} alt="" width={size} height={size} className="shrink-0 rounded-full bg-black object-cover" style={{ width: size, height: size }} />;
  }
  return (
    <span aria-hidden className="font-display inline-flex shrink-0 items-center justify-center rounded-full bg-navy-600 text-[10px] font-bold" style={{ width: size, height: size }}>
      {team?.short_name ?? team?.name.slice(0, 3).toUpperCase() ?? "?"}
    </span>
  );
}

/** A team's name, linked to its team page when the team has one. */
export function TeamLink({ team, className = "", children }: { team: Pick<LiveTeam, "slug"> | null; className?: string; children: React.ReactNode }) {
  if (!team?.slug) return <span className={className}>{children}</span>;
  return (
    <Link href={teamHref(team.slug)} className={`hover:text-pink-400 hover:underline ${className}`}>
      {children}
    </Link>
  );
}

export function TeamLabel({ team, size, className = "" }: { team: Pick<LiveTeam, "name" | "logo_url" | "short_name" | "slug"> | null; size?: number; className?: string }) {
  return (
    <TeamLink team={team} className={`flex min-w-0 items-center gap-2.5 ${className}`}>
      <Crest team={team} size={size} />
      <span className="truncate">{team?.name ?? "Unknown team"}</span>
    </TeamLink>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border border-dashed border-white/15 px-5 py-8 text-center text-white/55">{children}</p>;
}

export function Loading({ label = "Loading…" }: { label?: string }) {
  return <p className="animate-pulse rounded-lg border border-white/10 bg-navy-900 px-5 py-8 text-center text-white/60">{label}</p>;
}

export function StandingsTable({ division, compact = false, limit }: { division: LiveDivision; compact?: boolean; limit?: number }) {
  const rows = limit ? division.standings.slice(0, limit) : division.standings;
  if (rows.length === 0) return <Empty>No teams have been added to {division.name} yet.</Empty>;
  return (
    <div className="overflow-x-auto rounded-lg border border-white/10 bg-navy-900">
      <table className="w-full min-w-[320px] text-sm">
        <caption className="sr-only">{division.name} standings</caption>
        <thead>
          <tr className="font-display border-b border-white/10 bg-navy-800 text-left text-xs uppercase tracking-wider text-white/60">
            <th scope="col" className="w-12 px-3 py-2.5 text-center">Pos</th>
            <th scope="col" className="px-2 py-2.5">Team</th>
            <th scope="col" className="px-2 py-2.5 text-center" title="Played">P</th>
            {!compact && (
              <>
                <th scope="col" className="hidden px-2 py-2.5 text-center sm:table-cell" title="Won">W</th>
                <th scope="col" className="hidden px-2 py-2.5 text-center sm:table-cell" title="Drawn">D</th>
                <th scope="col" className="hidden px-2 py-2.5 text-center sm:table-cell" title="Lost">L</th>
                <th scope="col" className="hidden px-2 py-2.5 text-center md:table-cell" title="Goals for">GF</th>
                <th scope="col" className="hidden px-2 py-2.5 text-center md:table-cell" title="Goals against">GA</th>
              </>
            )}
            <th scope="col" className="px-2 py-2.5 text-center" title="Goal difference">GD</th>
            <th scope="col" className="px-3 py-2.5 text-center" title="Points">Pts</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r: LiveStanding) => (
            <tr key={r.team_id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
              <td className={`px-3 py-2.5 text-center font-semibold ${r.position === 1 ? "text-pink-400" : "text-white/70"}`}>
                <span className={`inline-block border-l-2 pl-2 ${r.position <= division.playoff_places ? "border-pink-500" : division.playoff_places > 0 ? "border-gold-400/60" : "border-transparent"}`}>{r.position}</span>
              </td>
              <td className="px-2 py-2.5 font-medium">
                <TeamLabel team={{ name: r.team_name, logo_url: r.logo_url, short_name: r.short_name, slug: r.slug }} size={compact ? 22 : 26} />
              </td>
              <td className="px-2 py-2.5 text-center text-white/80">{r.played}</td>
              {!compact && (
                <>
                  <td className="hidden px-2 py-2.5 text-center text-white/80 sm:table-cell">{r.won}</td>
                  <td className="hidden px-2 py-2.5 text-center text-white/80 sm:table-cell">{r.drawn}</td>
                  <td className="hidden px-2 py-2.5 text-center text-white/80 sm:table-cell">{r.lost}</td>
                  <td className="hidden px-2 py-2.5 text-center text-white/80 md:table-cell">{r.goals_for}</td>
                  <td className="hidden px-2 py-2.5 text-center text-white/80 md:table-cell">{r.goals_against}</td>
                </>
              )}
              <td className="px-2 py-2.5 text-center text-white/80">{r.goal_difference > 0 ? `+${r.goal_difference}` : r.goal_difference}</td>
              <td className="px-3 py-2.5 text-center font-bold">
                {r.points}
                {r.adjustment !== 0 && <span title="Includes a points adjustment" className="ml-0.5 text-gold-400">*</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {compact && (
        <Link href="/league-table" className="font-display block border-t border-white/10 py-2.5 text-center text-sm font-semibold uppercase tracking-wide text-pink-400 hover:bg-white/[0.03]">
          Full table →
        </Link>
      )}
    </div>
  );
}

const ukDate = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleString("en-GB", { ...o, timeZone: "Europe/London" });

export function LiveMatchCard({ m }: { m: LiveMatch }) {
  const played = m.status === "played";
  const label = m.status === "postponed" ? "Postponed" : m.status === "cancelled" ? "Cancelled" : played ? "Full time" : null;
  return (
    <article className="rounded-lg border border-white/10 bg-navy-900 p-4" aria-label={`${m.home.name} versus ${m.away.name}`}>
      <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-wider text-white/65">
        <span className="truncate">{m.competition}</span>
        <span className="shrink-0">{ukDate(m.kickoff_at, { weekday: "short", day: "numeric", month: "short" })}</span>
      </div>
      <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <TeamLink team={m.home} className="flex min-w-0 items-center justify-end gap-2 text-right">
          <span className="truncate font-semibold">{m.home.name}</span>
          <Crest team={m.home} size={34} />
        </TeamLink>
        <div className="font-display min-w-[64px] rounded bg-navy-800 px-3 py-1.5 text-center text-xl font-bold">
          {played ? (
            <>
              {m.home_score}
              <span className="mx-1 text-white/60">-</span>
              {m.away_score}
            </>
          ) : (
            <span className="text-base text-pink-400">{ukDate(m.kickoff_at, { hour: "2-digit", minute: "2-digit" })}</span>
          )}
        </div>
        <TeamLink team={m.away} className="flex min-w-0 items-center gap-2">
          <Crest team={m.away} size={34} />
          <span className="truncate font-semibold">{m.away.name}</span>
        </TeamLink>
      </div>
      {label && <p className={`mt-2 text-center text-[11px] uppercase tracking-wider ${played ? "text-white/60" : "text-gold-400"}`}>{label}</p>}
    </article>
  );
}
