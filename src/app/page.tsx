import Image from "next/image";
import Link from "next/link";
import Carousel from "@/components/Carousel";
import LeagueTable from "@/components/LeagueTable";
import MatchCard from "@/components/MatchCard";
import NewsCard from "@/components/NewsCard";
import { SampleBadge, SectionHeading } from "@/components/ui";
import { currentSeason, divisions, fixtures, news, players, results, site, slides, teamById } from "@/lib/data";

const shortcuts = [
  { href: "/league-table", label: "League standings", image: "/images/trophies/sas-reg-title-s5.webp" },
  { href: "/fixtures", label: "Fixtures & results", image: "/images/winners/moneymanmics-holding-conference-cup.webp" },
  { href: "/leaderboards", label: "Leaderboards", image: "/images/players/chatgpt-image-jul-12-2026-12-05-51-pm.webp" },
  { href: "/past-winners", label: "Past winners", image: "/images/honours/sas-wall-of-winners.webp" },
];

const competitions = [
  { name: "Premier Division", text: "Ten teams. Top four reach the playoffs.", href: "/league-table", fee: "Free entry" },
  { name: "Championship", text: "Nine teams chasing promotion.", href: "/league-table", fee: "Free entry" },
  { name: "SAS Cup", text: "Knockout cup for every registered team.", href: "/fixtures", fee: "Entry fee to be confirmed" },
  { name: "Playoffs", text: "The Season 6 crown and the SAS playoff trophy.", href: "/past-winners", fee: "Qualify through the league" },
];

export default function Home() {
  const featured = players.filter((p) => p.image).slice(0, 4);
  return (
    <>
      {/* Hero: slogan beside the carousel, side panel shortcuts */}
      <section className="bg-gradient-to-b from-navy-900 to-navy-950">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[minmax(0,260px)_minmax(0,1fr)_minmax(0,240px)] lg:py-10">
          <div className="flex flex-col justify-center">
            <Image src="/images/brand/sas-logo.png" alt={site.name} width={220} height={140} className="hidden lg:block" preload />
            <p className="font-display mt-0 text-sm font-bold uppercase tracking-[0.2em] text-pink-400 lg:mt-6">
              {currentSeason.game} · {currentSeason.name}
            </p>
            <h1 className="font-display mt-2 text-4xl font-extrabold uppercase leading-[0.95] sm:text-5xl">{site.slogan}</h1>
            <p className="mt-3 text-white/70">
              The home of competitive EAFC 27 Clubs for Xbox, PlayStation 5 and PC players.
            </p>
            <div className="mt-5 flex gap-3">
              <Link href="/sign-up" className="font-display rounded bg-pink-500 px-5 py-2.5 font-bold uppercase tracking-wide hover:bg-pink-600">
                Join the league
              </Link>
              <Link href="/eafc" className="font-display rounded border border-white/25 px-5 py-2.5 font-semibold uppercase tracking-wide hover:border-white">
                EAFC hub
              </Link>
            </div>
          </div>

          <Carousel slides={slides} />

          <aside aria-label="Quick links" className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            {shortcuts.map((s) => (
              <Link key={s.href} href={s.href} className="group relative block h-24 overflow-hidden rounded-lg border border-white/10 sm:h-28 lg:h-auto lg:flex-1">
                <Image src={s.image} alt="" fill sizes="240px" className="object-cover object-center opacity-60 transition duration-500 group-hover:scale-105 group-hover:opacity-80" />
                <div className="absolute inset-0 bg-gradient-to-r from-navy-950/90 to-navy-950/20" />
                <span className="font-display absolute bottom-3 left-3 text-lg font-bold uppercase leading-none">
                  {s.label} <span className="text-pink-400">→</span>
                </span>
              </Link>
            ))}
          </aside>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-6 lg:grid-cols-3">
        {/* Table preview */}
        <section className="lg:col-span-1">
          <SectionHeading title="Premier Division" href="/league-table" linkLabel="Table" />
          <div className="mb-3"><SampleBadge /></div>
          <LeagueTable rows={divisions[0].table.slice(0, 6)} compact caption="Premier Division top six" />
        </section>

        {/* Fixtures and results */}
        <section className="lg:col-span-2">
          <SectionHeading title="Fixtures & results" href="/fixtures" />
          <div className="mb-3"><SampleBadge /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            {fixtures.slice(0, 2).map((m) => <MatchCard key={m.id} m={m} />)}
            {results.slice(0, 2).map((m) => <MatchCard key={m.id} m={m} />)}
          </div>
        </section>
      </div>

      {/* Featured players */}
      <section className="mx-auto max-w-7xl px-4 pt-12">
        <SectionHeading title="Featured players" href="/leaderboards" linkLabel="Leaderboards" />
        <div className="mb-3"><SampleBadge label="Sample stats" /></div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {featured.map((p) => (
            <Link key={p.gamertag} href="/leaderboards" className="group relative block aspect-[3/4] overflow-hidden rounded-lg border border-white/10 bg-navy-900">
              <Image src={p.image!} alt={p.gamertag} fill sizes="(min-width: 768px) 300px, 50vw" className="object-cover object-top transition duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3">
                <p className="text-xs uppercase tracking-wider text-pink-400">{teamById(p.team)?.name}</p>
                <p className="font-display text-2xl font-extrabold uppercase leading-none">{p.gamertag}</p>
                <p className="mt-1 text-xs text-white/70">{p.goals} goals · {p.assists} assists</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Competitions */}
      <section className="mx-auto max-w-7xl px-4 pt-12">
        <SectionHeading title="Competitions" href="/eafc" linkLabel="EAFC hub" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {competitions.map((c) => (
            <Link key={c.name} href={c.href} className="group rounded-lg border border-white/10 bg-gradient-to-br from-navy-800 to-navy-900 p-5 hover:border-pink-500/60">
              <h3 className="font-display text-xl font-bold uppercase">{c.name}</h3>
              <p className="mt-1 text-sm text-white/70">{c.text}</p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-gold-400">{c.fee}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* News */}
      <section className="mx-auto max-w-7xl px-4 pt-12">
        <SectionHeading title="Latest news" href="/news" />
        <div className="mb-3"><SampleBadge label="Sample articles" /></div>
        <div className="grid gap-4 md:grid-cols-3">
          {news.slice(0, 3).map((n) => <NewsCard key={n.slug} item={n} />)}
        </div>
      </section>
    </>
  );
}
