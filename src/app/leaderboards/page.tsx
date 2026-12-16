import type { Metadata } from "next";
import LeaderboardTable from "@/components/LeaderboardTable";
import { PageHeader, SampleBadge } from "@/components/ui";
import { currentSeason, players } from "@/lib/data";

export const metadata: Metadata = { title: "Leaderboards" };

export default function LeaderboardsPage() {
  return (
    <>
      <PageHeader kicker={`${currentSeason.game} · ${currentSeason.name}`} title="Leaderboards" intro="Player rankings across every SAS competition. Each player is shown with their registered team.">
        <div className="mt-4"><SampleBadge label="Sample stats" /></div>
      </PageHeader>
      <div className="mx-auto max-w-7xl px-4 pt-10">
        <LeaderboardTable players={players} />
      </div>
    </>
  );
}
