import type { Metadata } from "next";
import FreeAgents from "@/components/FreeAgents";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Free agents" };

export default function FreeAgentsPage() {
  return (
    <>
      <PageHeader
        kicker="SAS Super League"
        title="Free agents"
        intro="Registered players who aren't on a team yet. Managers, this is where to find your next signing."
      />
      <div className="mx-auto max-w-7xl px-4 pt-10">
        <FreeAgents />
      </div>
    </>
  );
}
