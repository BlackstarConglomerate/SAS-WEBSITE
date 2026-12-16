import type { Metadata } from "next";
import Link from "next/link";
import LeagueTable from "@/components/LeagueTable";
import MatchCard from "@/components/MatchCard";
import NewsCard from "@/components/NewsCard";
import { PageHeader, SampleBadge, SectionHeading, TeamName } from "@/components/ui";
import { currentSeason, divisions, fixtures, news, players } from "@/lib/data";

export const metadata: Metadata = { title: "EAFC 27 hub" };

export default function EafcHub() {
  const top = [...players].sort((a, b) => b.goals - a.goals).slice(0, 5);
  return (
    <>
      <PageHeader kicker="Game hub" title="EA SPORTS FC 27" intro={`Clubs competitions for Xbox, PlayStation 5 and PC. ${currentSeason.name} is under way.`}>
        <nav aria-label="EAFC sections" className="mt-5 flex flex-wrap gap-2">
          {[
            ["#competitions", "Competitions"],
            ["#rankings", "Rankings"],
            ["#news", "News"],
          ].map(([href, label]) => (
            <a key={href} href={href} className="font-display rounded bg-navy-700 px-4 py-2 text-sm font-semibold uppercase tracking-wide hover:bg-pink-500">{label}</a>
          ))}
        </nav>
      </PageHeader>

      <div className="mx-auto max-w-7xl space-y-12 px-4 pt-10">
        <div className="flex"><SampleBadge /></div>
        <section id="competitions" className="grid gap-8 lg:grid-cols-2">
          {divisions.map((d) => (
            <div key={d.id}>
              <SectionHeading title={d.name} href={`/league-table#${d.id}`} linkLabel="Full table" />
              <LeagueTable rows={d.table.slice(0, 5)} compact caption={`${d.name} top five`} />
            </div>
          ))}
        </section>

        <section>
          <SectionHeading title="Next up" href="/fixtures" linkLabel="All fixtures" />
          <div className="grid gap-3 md:grid-cols-3">
            {fixtures.slice(0, 3).map((m) => <MatchCard key={m.id} m={m} />)}
          </div>
        </section>

        <section id="rankings">
          <SectionHeading title="Top scorers" href="/leaderboards" linkLabel="Leaderboards" />
          <ol className="divide-y divide-white/5 rounded-lg border border-white/10 bg-navy-900">
            {top.map((p, i) => (
              <li key={p.gamertag} className="flex items-center gap-4 px-4 py-3">
                <span className="font-display w-6 text-xl font-extrabold text-pink-400">{i + 1}</span>
                <span className="font-semibold">{p.gamertag}</span>
                <span className="hidden text-sm text-white/60 sm:block"><TeamName id={p.team} size={20} /></span>
                <span className="font-display ml-auto text-2xl font-bold">{p.goals}</span>
              </li>
            ))}
          </ol>
        </section>

        <section id="news">
          <SectionHeading title="EAFC 27 news" href="/news" />
          <div className="grid gap-4 md:grid-cols-3">
            {news.slice(0, 3).map((n) => <NewsCard key={n.slug} item={n} />)}
          </div>
        </section>

        <p className="text-sm text-white/50">
          More game categories are coming. <Link href="/about#contact" className="text-pink-400 hover:underline">Tell us what you want to play next.</Link>
        </p>
      </div>
    </>
  );
}
