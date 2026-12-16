import type { Metadata } from "next";
import LeagueTable from "@/components/LeagueTable";
import { PageHeader, SampleBadge, SectionHeading } from "@/components/ui";
import { currentSeason, divisions } from "@/lib/data";

export const metadata: Metadata = { title: "League table" };

export default function LeagueTablePage() {
  return (
    <>
      <PageHeader kicker={`${currentSeason.game} · ${currentSeason.name}`} title="League table" intro="Three points for a win, one for a draw. Ties are split by goal difference, then goals scored.">
        <div className="mt-4"><SampleBadge label="Sample standings" /></div>
      </PageHeader>
      <div className="mx-auto max-w-7xl space-y-12 px-4 pt-10">
        {divisions.map((d) => (
          <section key={d.id} id={d.id}>
            <SectionHeading title={d.name} />
            <LeagueTable rows={d.table} caption={`${d.name} standings`} />
          </section>
        ))}
        <p className="flex items-center gap-2 text-sm text-white/60">
          <span className="inline-block h-4 border-l-2 border-pink-500" /> Playoff places
          <span className="ml-4 text-white/40">Points rules and tie-breaks are placeholders until confirmed.</span>
        </p>
      </div>
    </>
  );
}
