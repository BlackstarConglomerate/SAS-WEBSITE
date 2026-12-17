import type { Metadata } from "next";
import EnterTeam from "@/components/EnterTeam";
import { SeasonFormat } from "@/components/SeasonFormat";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Team membership" };

export default function EnterPage() {
  return (
    <>
      <PageHeader kicker="SAS Super League" title="Team membership" intro="One membership per team covers every Season 6 competition." />
      <div className="mx-auto max-w-7xl space-y-12 px-4 pt-10">
        <section className="max-w-2xl rounded-lg border border-pink-500/40 bg-navy-900 p-5">
          <EnterTeam />
        </section>
        <SeasonFormat cta={false} />
      </div>
    </>
  );
}
