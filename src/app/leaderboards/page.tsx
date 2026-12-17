import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/live";
import { Leaderboard, SeasonName } from "@/components/sections";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Leaderboards" };

export default function LeaderboardsPage() {
  return (
    <>
      <PageHeader kicker={<Suspense fallback="EA SPORTS FC 27"><SeasonName /></Suspense>} title="Leaderboards" intro="Player rankings across every SAS competition. Players earn points in every approved fixture: Man of the Match, goals, assists, clean sheets, possession won and lost, and their match rating." />
      <div className="mx-auto max-w-7xl px-4 pt-10">
        <Suspense fallback={<Loading label="Loading leaderboard…" />}>
          <Leaderboard />
        </Suspense>
      </div>
    </>
  );
}
