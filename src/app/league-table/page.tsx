import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/live";
import { AllTables, PointsRule, SeasonName } from "@/components/sections";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "League table" };

export default function LeagueTablePage() {
  return (
    <>
      <PageHeader kicker={<Suspense fallback="EA SPORTS FC 27"><SeasonName /></Suspense>} title="League table" intro={<Suspense fallback={null}><PointsRule /></Suspense>} />
      <div className="mx-auto max-w-7xl space-y-8 px-4 pt-10">
        <Suspense fallback={<Loading label="Loading standings…" />}>
          <AllTables />
        </Suspense>
        <p className="flex flex-wrap items-center gap-2 text-sm text-white/60">
          <span className="inline-block h-4 border-l-2 border-pink-500" /> Playoffs
          <span className="ml-4 inline-block h-4 border-l-2 border-gold-400/60" /> Play-in for the 8th playoff spot, then Conference Cup
          <span className="ml-4 text-white/40"><span className="text-gold-400">*</span> includes a points adjustment</span>
        </p>
      </div>
    </>
  );
}
