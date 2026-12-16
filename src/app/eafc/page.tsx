import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/live";
import NewsCard from "@/components/NewsCard";
import { SeasonFormat } from "@/components/SeasonFormat";
import { CompactTables, MatchList, TopScorers } from "@/components/sections";
import { PageHeader, SampleBadge, SectionHeading } from "@/components/ui";
import { news } from "@/lib/data";

export const metadata: Metadata = { title: "EAFC 27 hub" };

export default function EafcHub() {
  return (
    <>
      <PageHeader kicker="Game hub" title="EA SPORTS FC 27" intro="Clubs competitions for Xbox, PlayStation 5 and PC.">
        <nav aria-label="EAFC sections" className="mt-5 flex flex-wrap gap-2">
          {[
            ["#format", "Season 6"],
            ["#competitions", "Tables"],
            ["#rankings", "Rankings"],
            ["#news", "News"],
          ].map(([href, label]) => (
            <a key={href} href={href} className="font-display rounded bg-navy-700 px-4 py-2 text-sm font-semibold uppercase tracking-wide hover:bg-pink-500">{label}</a>
          ))}
        </nav>
      </PageHeader>

      <div className="mx-auto max-w-7xl space-y-12 px-4 pt-10">
        <SeasonFormat />
        <section id="competitions">
          <Suspense fallback={<Loading label="Loading tables…" />}>
            <CompactTables limit={5} max={4} />
          </Suspense>
        </section>

        <section>
          <SectionHeading title="Next up" href="/fixtures" linkLabel="All fixtures" />
          <Suspense fallback={<Loading label="Loading fixtures…" />}>
            <MatchList which="upcoming" limit={3} cols="md:grid-cols-3" />
          </Suspense>
        </section>

        <section id="rankings">
          <SectionHeading title="Top scorers" href="/leaderboards" linkLabel="Leaderboards" />
          <Suspense fallback={<Loading label="Loading scorers…" />}>
            <TopScorers />
          </Suspense>
        </section>

        <section id="news">
          <SectionHeading title="EAFC 27 news" href="/news" />
          <div className="mb-3"><SampleBadge label="Sample articles" /></div>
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
