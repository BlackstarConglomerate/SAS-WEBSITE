import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader, SectionHeading } from "@/components/ui";
import { awardCategories, playerAwards, seasonWinners } from "@/lib/data";
import { honourTeams, playerHref, teamHref } from "@/lib/links";

const link = "hover:text-pink-400 hover:underline";

/** A team named on the honours list, linked to its page when it has one. */
function TeamName({ entry }: { entry: string }) {
  const parts = honourTeams(entry);
  return (
    <>
      {parts.map((t, i) => (
        <span key={t.name}>
          {i > 0 && " and "}
          {t.slug ? <Link href={teamHref(t.slug)} className={link}>{t.name}</Link> : t.name}
        </span>
      ))}
    </>
  );
}

const PlayerName = ({ name }: { name: string }) => <Link href={playerHref(name)} className={link}>{name}</Link>;

export const metadata: Metadata = { title: "Past winners" };

export default function PastWinnersPage() {
  return (
    <>
      <PageHeader kicker="Hall of fame" title="Past winners" intro="Every champion and award winner from Season 1 to Season 5.">
        <Link href="/" className="font-display mt-5 inline-block rounded border border-white/25 px-4 py-2 text-sm font-semibold uppercase tracking-wide hover:border-white">
          ← Back to home
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-7xl space-y-14 px-4 pt-10">
        <section id="season-winners">
          <SectionHeading title="Season winners" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {seasonWinners.map((s) => (
              <article key={s.season} className="rounded-lg border border-gold-400/30 bg-gradient-to-br from-navy-800 to-navy-900 p-5">
                <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-gold-400">Season {s.season}</p>
                <h3 className="font-display mt-1 text-3xl font-extrabold uppercase"><TeamName entry={s.playoffChampion} /></h3>
                <p className="text-xs uppercase tracking-wider text-white/65">Playoff champion</p>
                <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-sm">
                  <div><dt className="text-[11px] uppercase tracking-wider text-white/65">Regular season</dt><dd className="font-semibold"><TeamName entry={s.regularSeasonChampion} /></dd></div>
                  <div><dt className="text-[11px] uppercase tracking-wider text-white/65">Cup</dt><dd className="font-semibold"><TeamName entry={s.cupWinner} /></dd></div>
                  <div><dt className="text-[11px] uppercase tracking-wider text-white/65">Ballon d&apos;Or</dt><dd className="font-semibold"><PlayerName name={s.ballonDor} /></dd></div>
                </dl>
              </article>
            ))}
          </div>
          <figure className="mt-8 overflow-hidden rounded-lg border border-white/10">
            <Image src="/images/honours/sas-wall-of-winners.webp" alt="SAS Wall of Winners graphic, Seasons 1 to 5" width={1080} height={1350} sizes="(min-width: 768px) 600px, 100vw" className="mx-auto h-auto w-full max-w-xl" />
          </figure>
        </section>

        <section id="player-awards">
          <SectionHeading title="Player awards" />
          <div className="overflow-x-auto rounded-lg border border-white/10 bg-navy-900">
            <table className="w-full min-w-[720px] text-sm">
              <caption className="sr-only">Player awards by season</caption>
              <thead>
                <tr className="font-display border-b border-white/10 bg-navy-800 text-left text-xs uppercase tracking-wider text-white/60">
                  <th scope="col" className="px-3 py-2.5">Season</th>
                  {awardCategories.map((c) => <th key={c} scope="col" className="px-3 py-2.5">{c}</th>)}
                </tr>
              </thead>
              <tbody>
                {playerAwards.map((row) => (
                  <tr key={row.season} className="border-b border-white/5 last:border-0">
                    <th scope="row" className="font-display px-3 py-3 text-left text-base font-bold text-gold-400">S{row.season}</th>
                    {row.winners.map((w, i) => <td key={i} className={`px-3 py-3 ${i === 0 ? "font-bold" : "text-white/85"}`}><PlayerName name={w} /></td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <figure className="mt-8 overflow-hidden rounded-lg border border-white/10">
            <Image src="/images/honours/sas-seasons-wall-of-honor.webp" alt="SAS Wall of Honours graphic, player awards Seasons 1 to 5" width={1080} height={1350} sizes="(min-width: 768px) 600px, 100vw" className="mx-auto h-auto w-full max-w-xl" />
          </figure>
        </section>

        <div className="text-center">
          <Link href="/" className="font-display inline-block rounded bg-pink-600 px-6 py-3 font-bold uppercase tracking-wide hover:bg-pink-700">← Return to home</Link>
        </div>
      </div>
    </>
  );
}
