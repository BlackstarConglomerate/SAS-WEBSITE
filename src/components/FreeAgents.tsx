"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/lib/supabase/useAuth";
import type { LiveTeam } from "@/lib/live";
import { buttonClass } from "./forms";
import { Empty, Loading, TeamLabel } from "./live";

const sinceDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" });

type Agent = { display_name: string; last_team_id: string | null; free_since: string };

/**
 * Registered players with no current team. Names come from `free_agents()`, which only
 * signed-in members can call and which returns display names and team history only:
 * real names, emails and gaming IDs stay private (see the privacy policy).
 */
export default function FreeAgents() {
  const { user, loading } = useAuth();
  const [data, setData] = useState<{ for: string; agents: Agent[]; teams: LiveTeam[]; error: boolean } | null>(null);

  useEffect(() => {
    if (!user) return;
    const sb = supabase();
    Promise.all([sb.rpc("free_agents"), sb.from("teams").select("id, name, short_name, logo_url")]).then(([agents, teams]) =>
      setData({ for: user.id, agents: (agents.data ?? []) as Agent[], teams: (teams.data ?? []) as LiveTeam[], error: !!agents.error }),
    );
  }, [user]);

  if (loading) return <Loading />;
  if (!user)
    return (
      <div className="max-w-2xl space-y-3 rounded-lg border border-pink-500/40 bg-navy-900 p-5">
        <p className="text-white/75">The free agent list is for registered members. Sign in to see who is looking for a team.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/sign-in?next=/free-agents" className={`${buttonClass} inline-block`}>Sign in</Link>
          <Link href="/sign-up" className="font-display rounded border border-white/25 px-5 py-3 font-semibold uppercase tracking-wide hover:border-white">Sign up</Link>
        </div>
      </div>
    );
  if (!data || data.for !== user.id) return <Loading label="Loading free agents…" />;
  if (data.error) return <Empty>Couldn&apos;t load the free agent list. Refresh the page to try again.</Empty>;
  if (data.agents.length === 0) return <Empty>Every registered player is on a team right now. Check back later.</Empty>;

  const teamById = new Map(data.teams.map((t) => [t.id, t]));
  return (
    <div className="space-y-4">
      <p className="text-sm text-white/65">
        {data.agents.length} {data.agents.length === 1 ? "player is" : "players are"} without a team. To sign one, ask them to request your team from their profile, or{" "}
        <Link href="/about#contact" className="text-pink-400 hover:underline">contact the admins</Link>.
      </p>
      <div className="overflow-x-auto rounded-lg border border-white/10 bg-navy-900">
        <table className="w-full min-w-[320px] text-sm">
          <caption className="sr-only">Free agents</caption>
          <thead>
            <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-white/60">
              <th scope="col" className="px-4 py-3">Player</th>
              <th scope="col" className="px-4 py-3">Last team</th>
              <th scope="col" className="px-4 py-3 text-right">Free since</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {data.agents.map((a, i) => {
              const last = a.last_team_id ? teamById.get(a.last_team_id) ?? null : null;
              return (
                <tr key={`${a.display_name}-${i}`}>
                  <th scope="row" className="px-4 py-3 text-left font-semibold">{a.display_name}</th>
                  <td className="px-4 py-3 text-white/70">{last ? <TeamLabel team={last} size={22} /> : <span className="text-white/50">New to SAS</span>}</td>
                  <td className="px-4 py-3 text-right text-white/70">{sinceDate(a.free_since)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
