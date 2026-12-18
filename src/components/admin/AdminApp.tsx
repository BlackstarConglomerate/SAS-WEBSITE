"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/supabase/useAuth";
import { ConfirmHost, Msg, sb, useSeasons, useTeams } from "./kit";
import { EntriesPanel } from "./entries";
import { InboxPanel } from "./inbox";
import { SeasonsPanel, TeamsPanel } from "./league";
import { AuditPanel, FixturesPanel, StatsPanel } from "./matches";
import { PlayersPanel, RequestsPanel } from "./people";
import { LogoRequestsPanel, PlayerStatsApprovalsPanel, ResultsPanel, ScoringRulesPanel } from "./submissions";

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "requests", label: "Team requests", alert: "team or logo requests to review" },
  { id: "results", label: "Results & player stats", alert: "results or player stats to approve" },
  { id: "inbox", label: "Contact inbox", alert: "new messages" },
  { id: "entries", label: "Paid entries", alert: "teams yet to pay while entries are open" },
  { id: "fixtures", label: "Fixtures & results", alert: "past fixtures with no score entered" },
  { id: "stats", label: "Player stats" },
  { id: "league", label: "Seasons & divisions" },
  { id: "teams", label: "Teams" },
  { id: "players", label: "Players" },
  { id: "audit", label: "Audit history" },
] as const;
type Tab = (typeof tabs)[number]["id"];

export default function AdminApp() {
  const { user, loading } = useAuth();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    sb().from("profiles").select("role").eq("id", user.id).maybeSingle().then(({ data }) => setRole(data?.role ?? "player"));
  }, [user]);

  if (loading || (user && role === null)) return <p className="animate-pulse py-16 text-center text-white/65">Checking your access…</p>;
  if (!user)
    return (
      <div className="py-16 text-center">
        <p className="text-white/70">Sign in with an admin account to use the dashboard.</p>
        <Link href="/sign-in?next=/admin" className="font-display mt-4 inline-block rounded bg-pink-600 px-5 py-2.5 font-bold uppercase">Sign in</Link>
      </div>
    );
  if (role !== "admin") return <p className="py-16 text-center text-white/70">This account doesn&apos;t have admin access. Ask an existing admin to give you access from the Players tab.</p>;
  return <Dashboard myId={user.id} />;
}

function Dashboard({ myId }: { myId: string }) {
  const [tab, setTab] = useState<Tab>("overview");
  const [teams, teamsError, reloadTeams] = useTeams();
  const [seasons, seasonsError, reloadSeasons] = useSeasons();
  const [counts, setCounts] = useState<Record<string, number>>({});

  const loadCounts = useCallback(() => {
    const n = (p: PromiseLike<{ count: number | null }>) => Promise.resolve(p).then((r) => r.count ?? 0);
    const head = { count: "exact" as const, head: true };
    const unpaidTeams = async () => {
      // Only nag about payments while the current season is taking entries.
      const { data: season } = await sb().from("seasons").select("id, entries_open").eq("is_current", true).maybeSingle();
      if (!season?.entries_open) return 0;
      const [{ data: active }, { data: paid }] = await Promise.all([
        sb().from("teams").select("id").eq("status", "active"),
        sb().from("competition_entries").select("team_id").eq("season_id", season.id).eq("status", "paid"),
      ]);
      const paidIds = new Set((paid ?? []).map((e) => e.team_id));
      return (active ?? []).filter((t) => !paidIds.has(t.id)).length;
    };
    Promise.all([
      n(sb().from("team_requests").select("id", head).eq("status", "pending")),
      n(sb().from("profiles").select("id", head)),
      n(sb().from("teams").select("id", head).eq("status", "active")),
      n(sb().from("matches").select("id", head).eq("status", "scheduled")),
      n(sb().from("matches").select("id", head).eq("status", "played")),
      n(sb().from("contact_messages").select("id", head).eq("status", "new")),
      n(sb().from("logo_requests").select("id", head).eq("status", "pending")),
      n(sb().from("result_submissions").select("id", head).eq("status", "pending")),
      n(sb().from("stat_submissions").select("id", head).eq("status", "pending")),
      // Fixtures whose kick-off has passed but still have no result.
      n(sb().from("matches").select("id", head).eq("status", "scheduled").lt("kickoff_at", new Date().toISOString())),
      unpaidTeams().catch(() => 0),
    ]).then(([requests, players, teamCount, upcoming, played, inbox, logos, results, stats, overdue, unpaid]) =>
      setCounts({ requests: requests + logos, players, teams: teamCount, upcoming, played, inbox, results: results + stats, fixtures: overdue, entries: unpaid }),
    );
  }, []);

  useEffect(() => {
    loadCounts();
    // Keep the badges fresh while the dashboard is open, and when the admin comes back to the tab.
    const timer = setInterval(loadCounts, 60_000);
    window.addEventListener("focus", loadCounts);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", loadCounts);
    };
  }, [loadCounts]);

  const reloadTeamsAndCounts = () => {
    reloadTeams();
    loadCounts();
  };

  const cards: { label: string; value: number | undefined; tab: Tab; hot?: boolean }[] = [
    { label: "Team and logo requests", value: counts.requests, tab: "requests", hot: (counts.requests ?? 0) > 0 },
    { label: "Results and stats to approve", value: counts.results, tab: "results", hot: (counts.results ?? 0) > 0 },
    { label: "New messages", value: counts.inbox, tab: "inbox", hot: (counts.inbox ?? 0) > 0 },
    { label: "Fixtures needing a score", value: counts.fixtures, tab: "fixtures", hot: (counts.fixtures ?? 0) > 0 },
    { label: "Players", value: counts.players, tab: "players" },
    { label: "Active teams", value: counts.teams, tab: "teams" },
    { label: "Upcoming fixtures", value: counts.upcoming, tab: "fixtures" },
    { label: "Results entered", value: counts.played, tab: "fixtures" },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
      <ConfirmHost />
      <nav aria-label="Admin sections" className="no-scrollbar flex gap-1 overflow-x-auto lg:sticky lg:top-28 lg:flex-col lg:self-start">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            aria-current={tab === t.id ? "page" : undefined}
            className={`font-display shrink-0 rounded px-3 py-2 text-left text-sm font-semibold uppercase tracking-wide ${tab === t.id ? "bg-pink-600 text-white" : "text-white/70 hover:bg-white/5 hover:text-white"}`}
          >
            <span className="flex items-center justify-between gap-2">
              {t.label}
              {"alert" in t && (counts[t.id] ?? 0) > 0 && (
                <span
                  title={t.alert}
                  aria-label={`${counts[t.id]} ${t.alert}`}
                  className={`min-w-5 shrink-0 rounded-full px-1.5 text-center text-xs font-bold leading-5 ${tab === t.id ? "bg-white text-pink-600" : "bg-rose-500 text-white shadow-[0_0_0_3px_rgba(244,63,94,0.25)]"}`}
                >
                  {(counts[t.id] ?? 0) > 99 ? "99+" : counts[t.id]}
                </span>
              )}
            </span>
          </button>
        ))}
      </nav>
      <div className="min-w-0 space-y-6">
        {(teamsError || seasonsError) && <Msg msg={{ tone: "error", text: teamsError ?? seasonsError ?? "" }} />}
        {tab === "overview" && (
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {cards.map((c) => (
                <button key={c.label} onClick={() => setTab(c.tab)} className={`rounded-lg border bg-navy-900 p-4 text-left hover:border-pink-500/60 ${c.hot ? "border-pink-500" : "border-white/10"}`}>
                  <p className="font-display text-4xl font-extrabold">{c.value ?? "…"}</p>
                  <p className="mt-1 text-xs uppercase tracking-wider text-white/60">{c.label}</p>
                </button>
              ))}
            </div>
            <div className="rounded-lg border border-white/10 bg-navy-900 p-5 text-sm text-white/70">
              <h2 className="font-display mb-2 text-lg font-bold uppercase text-white">Getting a season running</h2>
              <ol className="list-decimal space-y-1 pl-5">
                <li>In <strong>Seasons &amp; divisions</strong>, check the points per win and draw, add your divisions and put teams in each one.</li>
                <li>In <strong>Fixtures &amp; results</strong>, add the fixtures. They show on the site straight away.</li>
                <li>After each match, open it and enter the score. The league table updates on its own.</li>
                <li>Add or update season totals in <strong>Player stats</strong> for the leaderboards.</li>
                <li>Approve players&apos; team requests as they come in. The first player approved into a team without a manager (or who creates a new team) becomes its manager. You can change managers in <strong>Teams</strong>.</li>
                <li>Home managers submit scores after each match. Each manager also sends their players&apos; stats. Check them against the stat pictures in <strong>Results &amp; player stats</strong> and approve them; player points and the leaderboard update on their own.</li>
              </ol>
            </div>
          </>
        )}
        {tab === "requests" && (
          <>
            <RequestsPanel onChange={reloadTeamsAndCounts} />
            <LogoRequestsPanel onChange={reloadTeamsAndCounts} />
          </>
        )}
        {tab === "results" && (
          <>
            <ResultsPanel onChange={loadCounts} />
            <PlayerStatsApprovalsPanel onChange={loadCounts} />
          </>
        )}
        {tab === "players" && <PlayersPanel myId={myId} />}
        {tab === "teams" && teams && <TeamsPanel teams={teams} reload={reloadTeamsAndCounts} />}
        {tab === "league" && seasons && teams && <SeasonsPanel seasons={seasons} reload={reloadSeasons} teams={teams} />}
        {tab === "fixtures" && seasons && teams && <FixturesPanel seasons={seasons} teams={teams} onChange={loadCounts} />}
        {tab === "stats" && seasons && teams && (
          <>
            <ScoringRulesPanel seasons={seasons} />
            <StatsPanel seasons={seasons} teams={teams} />
          </>
        )}
        {tab === "entries" && seasons && teams && <EntriesPanel seasons={seasons} teams={teams} reloadSeasons={() => {
              reloadSeasons();
              loadCounts();
            }} />}
        {tab === "inbox" && <InboxPanel onChange={loadCounts} />}
        {tab === "audit" && <AuditPanel />}
      </div>
    </div>
  );
}
