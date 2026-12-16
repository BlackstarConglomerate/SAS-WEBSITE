import type { Metadata } from "next";
import AdminApp from "@/components/admin/AdminApp";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <>
      <PageHeader kicker="SAS Gaming" title="Admin dashboard" intro="Run the league: results, fixtures, teams, players and approvals." />
      <div className="mx-auto max-w-7xl px-4 pt-8">
        <AdminApp />
      </div>
    </>
  );
}
