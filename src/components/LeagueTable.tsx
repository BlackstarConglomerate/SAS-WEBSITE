import Link from "next/link";
import type { StandingRow } from "@/lib/data";
import { FormPill, TeamName } from "./ui";

export default function LeagueTable({ rows, compact = false, caption }: { rows: StandingRow[]; compact?: boolean; caption: string }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-white/10 bg-navy-900">
      <table className="w-full min-w-[320px] text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="font-display border-b border-white/10 bg-navy-800 text-left text-xs uppercase tracking-wider text-white/60">
            <th scope="col" className="w-10 px-3 py-2.5 text-center">Pos</th>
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
            {!compact && <th scope="col" className="hidden px-3 py-2.5 lg:table-cell">Form</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.team} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
              <td className={`px-3 py-2.5 text-center font-semibold ${r.pos <= 1 ? "text-pink-400" : "text-white/70"}`}>
                <span className={`inline-block border-l-2 pl-2 ${r.pos <= 4 ? "border-pink-500" : "border-transparent"}`}>{r.pos}</span>
              </td>
              <td className="px-2 py-2.5 font-medium">
                <TeamName id={r.team} size={compact ? 22 : 26} />
              </td>
              <td className="px-2 py-2.5 text-center text-white/80">{r.played}</td>
              {!compact && (
                <>
                  <td className="hidden px-2 py-2.5 text-center text-white/80 sm:table-cell">{r.w}</td>
                  <td className="hidden px-2 py-2.5 text-center text-white/80 sm:table-cell">{r.d}</td>
                  <td className="hidden px-2 py-2.5 text-center text-white/80 sm:table-cell">{r.l}</td>
                  <td className="hidden px-2 py-2.5 text-center text-white/80 md:table-cell">{r.gf}</td>
                  <td className="hidden px-2 py-2.5 text-center text-white/80 md:table-cell">{r.ga}</td>
                </>
              )}
              <td className="px-2 py-2.5 text-center text-white/80">{r.gd > 0 ? `+${r.gd}` : r.gd}</td>
              <td className="px-3 py-2.5 text-center font-bold">{r.pts}</td>
              {!compact && (
                <td className="hidden px-3 py-2.5 lg:table-cell">
                  <span className="flex gap-1">
                    {r.form.map((f, i) => (
                      <FormPill key={i} r={f} />
                    ))}
                  </span>
                </td>
              )}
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
