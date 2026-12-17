import "server-only";
import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";

/**
 * Live league data read on the server at request time, so admin updates show up
 * without a redeploy. Uses the public key: row-level security only returns published rows.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://idzesrzrpddwmhmaenjq.supabase.co";
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_ZQkWXuJN2cxCpngPFSq2-A_2IoGbkf_";

async function db() {
  await connection();
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export type LiveTeam = { id: string; name: string; short_name: string | null; logo_url: string | null };

export type LiveStanding = {
  team_id: string;
  team_name: string;
  logo_url: string | null;
  short_name: string | null;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  adjustment: number;
  points: number;
  position: number;
};

export type LiveDivision = { id: string; name: string; playoff_places: number; standings: LiveStanding[] };

export type LiveMatch = {
  id: string;
  competition: string;
  kickoff_at: string;
  status: "scheduled" | "played" | "postponed" | "cancelled";
  home_score: number | null;
  away_score: number | null;
  home: LiveTeam;
  away: LiveTeam;
};

export type LivePlayer = {
  id: string;
  player_name: string;
  position: string | null;
  appearances: number;
  goals: number;
  assists: number;
  clean_sheets: number;
  avg_rating: number | null;
  points: number;
  motm: number;
  team: LiveTeam | null;
};

export type LiveSeason = { id: string; name: string; game: string; points_win: number; points_draw: number; points_loss: number };

const teamCols = "id, name, short_name, logo_url";

export async function getCurrentSeason(): Promise<LiveSeason | null> {
  const sb = await db();
  const { data } = await sb.from("seasons").select("id, name, game, points_win, points_draw, points_loss").eq("is_current", true).maybeSingle();
  return data;
}

export async function getDivisions(seasonId: string): Promise<LiveDivision[]> {
  const sb = await db();
  const [{ data: divs }, { data: rows }] = await Promise.all([
    sb.from("divisions").select("id, name, playoff_places, sort_order").eq("season_id", seasonId).order("sort_order").order("name"),
    sb.from("standings").select("*").order("position"),
  ]);
  return (divs ?? []).map((d) => ({
    id: d.id,
    name: d.name,
    playoff_places: d.playoff_places,
    standings: ((rows ?? []) as (LiveStanding & { division_id: string })[]).filter((r) => r.division_id === d.id),
  }));
}

export async function getMatches(seasonId: string, which: "upcoming" | "results", limit = 50): Promise<LiveMatch[]> {
  const sb = await db();
  let q = sb
    .from("matches")
    .select(`id, competition, kickoff_at, status, home_score, away_score, home:teams!matches_home_team_id_fkey(${teamCols}), away:teams!matches_away_team_id_fkey(${teamCols})`)
    .eq("season_id", seasonId);
  q = which === "upcoming"
    ? q.in("status", ["scheduled", "postponed"]).order("kickoff_at", { ascending: true })
    : q.in("status", ["played", "cancelled"]).order("kickoff_at", { ascending: false });
  const { data } = await q.limit(limit);
  return (data ?? []) as unknown as LiveMatch[];
}

export async function getPlayers(seasonId: string): Promise<LivePlayer[]> {
  const sb = await db();
  const { data } = await sb
    .from("player_stats")
    .select(`id, player_name, position, appearances, goals, assists, clean_sheets, avg_rating, points, motm, team:teams(${teamCols})`)
    .eq("season_id", seasonId)
    .order("points", { ascending: false })
    .order("goals", { ascending: false });
  return (data ?? []) as unknown as LivePlayer[];
}

/** Totals per competition, from approved fixture stats only. */
export async function getCompetitionPlayers(seasonId: string): Promise<Record<string, LivePlayer[]>> {
  const sb = await db();
  const [{ data: rows }, { data: teams }] = await Promise.all([
    sb.from("player_competition_stats").select("competition, player_name, team_id, appearances, goals, assists, clean_sheets, motm, avg_rating, points").eq("season_id", seasonId),
    sb.from("teams").select(teamCols),
  ]);
  const out: Record<string, LivePlayer[]> = {};
  for (const r of (rows ?? []) as (Omit<LivePlayer, "id" | "team" | "position"> & { competition: string; team_id: string | null })[]) {
    (out[r.competition] ??= []).push({
      ...r,
      id: `${r.competition}:${r.player_name}`,
      position: null,
      points: Number(r.points),
      team: ((teams ?? []) as LiveTeam[]).find((t) => t.id === r.team_id) ?? null,
    });
  }
  return out;
}
