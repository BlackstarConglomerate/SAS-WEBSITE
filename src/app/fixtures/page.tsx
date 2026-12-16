import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/live";
import { MatchList, SeasonName } from "@/components/sections";
import { PageHeader, SectionHeading } from "@/components/ui";

export const metadata: Metadata = { title: "Fixtures & results" };

export default function FixturesPage() {
  return (
    <>
      <PageHeader kicker={<Suspense fallback="EA SPORTS FC 27"><SeasonName /></Suspense>} title="Fixtures & results" intro="Every upcoming match and every final score. All times are UK time." />
      <div className="mx-auto max-w-7xl space-y-12 px-4 pt-10">
        <section id="fixtures">
          <SectionHeading title="Upcoming fixtures" />
          <Suspense fallback={<Loading label="Loading fixtures…" />}>
            <MatchList which="upcoming" />
          </Suspense>
        </section>
        <section id="results">
          <SectionHeading title="Latest results" />
          <Suspense fallback={<Loading label="Loading results…" />}>
            <MatchList which="results" />
          </Suspense>
        </section>
      </div>
    </>
  );
}
