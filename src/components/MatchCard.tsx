import type { Match } from "@/lib/data";
import { teamById } from "@/lib/data";
import { TeamBadge, formatDate } from "./ui";

export default function MatchCard({ m }: { m: Match }) {
  const played = m.status === "played";
  const home = teamById(m.home)?.name ?? m.home;
  const away = teamById(m.away)?.name ?? m.away;
  return (
    <article className="rounded-lg border border-white/10 bg-navy-900 p-4" aria-label={`${home} versus ${away}`}>
      <div className="flex items-center justify-between text-xs uppercase tracking-wider text-white/50">
        <span>{m.competition}</span>
        <span>
          {formatDate(m.date)} {!played && `· ${m.time}`}
        </span>
      </div>
      <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="flex min-w-0 items-center justify-end gap-2 text-right">
          <span className="truncate font-semibold">{home}</span>
          <TeamBadge id={m.home} size={34} />
        </div>
        <div className="font-display min-w-[64px] rounded bg-navy-800 px-3 py-1.5 text-center text-xl font-bold">
          {played ? (
            <>
              {m.homeScore}
              <span className="mx-1 text-white/40">-</span>
              {m.awayScore}
            </>
          ) : (
            <span className="text-base text-pink-400">{m.time}</span>
          )}
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <TeamBadge id={m.away} size={34} />
          <span className="truncate font-semibold">{away}</span>
        </div>
      </div>
      {played && <p className="mt-2 text-center text-[11px] uppercase tracking-wider text-white/40">Full time</p>}
    </article>
  );
}
