import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/live";
import { Leaderboard, SeasonName } from "@/components/sections";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Leaderboards" };

export default function LeaderboardsPage() {
  return (
    <>
      <PageHeader kicker={<Suspense fallback="EA SPORTS FC 27"><SeasonName /></Suspense>} title="Leaderboards" intro="Player rankings across every SAS competition. Each player is shown with their registered team." />
      <div className="mx-auto max-w-7xl px-4 pt-10">
        <Suspense fallback={<Loading label="Loading leaderboard…" />}>
          <Leaderboard />
        </Suspense>
      </div>
    </>
  );
}
