import type { Metadata } from "next";
import MatchCard from "@/components/MatchCard";
import { PageHeader, SampleBadge, SectionHeading } from "@/components/ui";
import { currentSeason, fixtures, results } from "@/lib/data";

export const metadata: Metadata = { title: "Fixtures & results" };

export default function FixturesPage() {
  return (
    <>
      <PageHeader kicker={`${currentSeason.game} · ${currentSeason.name}`} title="Fixtures & results" intro="Every upcoming match and every final score. All times are UK time.">
        <div className="mt-4"><SampleBadge label="Sample matches" /></div>
      </PageHeader>
      <div className="mx-auto max-w-7xl space-y-12 px-4 pt-10">
        <section id="fixtures">
          <SectionHeading title="Upcoming fixtures" />
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {fixtures.map((m) => <MatchCard key={m.id} m={m} />)}
          </div>
        </section>
        <section id="results">
          <SectionHeading title="Latest results" />
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {results.map((m) => <MatchCard key={m.id} m={m} />)}
          </div>
        </section>
      </div>
    </>
  );
}
