import type { Metadata } from "next";
import NewsCard from "@/components/NewsCard";
import { PageHeader, SampleBadge } from "@/components/ui";
import { news } from "@/lib/data";

export const metadata: Metadata = { title: "News" };

export default function NewsPage() {
  const [lead, ...rest] = news;
  return (
    <>
      <PageHeader kicker="SAS Gaming · EAFC 27" title="News" intro="League announcements, match reports and EAFC 27 updates.">
        <div className="mt-4"><SampleBadge label="Sample articles" /></div>
      </PageHeader>
      <div className="mx-auto max-w-7xl px-4 pt-10">
        <div className="grid gap-6 lg:grid-cols-2">
          <NewsCard item={lead} large />
          <div className="grid gap-6 sm:grid-cols-2">
            {rest.map((n) => <NewsCard key={n.slug} item={n} />)}
          </div>
        </div>
      </div>
    </>
  );
}
