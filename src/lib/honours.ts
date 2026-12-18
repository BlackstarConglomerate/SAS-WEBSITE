import { awardCategories, playerAwards, seasonWinners } from "./data";
import { honourTeams } from "./links";

export type Honour = { season: number; title: string };

const teamTitles = [
  ["playoffChampion", "Playoff champions"],
  ["regularSeasonChampion", "Regular season champions"],
  ["cupWinner", "Cup winners"],
] as const;

/** Trophies a team has won, newest season first, from the SAS Wall of Winners. */
export function teamHonours(slug: string): Honour[] {
  const out: Honour[] = [];
  for (const s of seasonWinners) {
    for (const [key, title] of teamTitles) {
      const match = honourTeams(s[key]).find((t) => t.slug === slug);
      if (match) out.push({ season: s.season, title: match.name.includes("(") ? `${title} ${match.name.slice(match.name.indexOf("("))}` : title });
    }
  }
  return out;
}

/** Individual awards a player has won, newest season first, from the SAS Wall of Honours. */
export function playerHonours(name: string): Honour[] {
  const key = name.trim().toLowerCase();
  return playerAwards.flatMap((row) => row.winners.flatMap((w, i) => (w.toLowerCase() === key ? [{ season: row.season, title: awardCategories[i] }] : [])));
}

/** The name as written on the honours graphics, when the player has an award there. */
export function honoursName(name: string): string | undefined {
  const key = name.trim().toLowerCase();
  return playerAwards.flatMap((r) => r.winners).find((w) => w.toLowerCase() === key);
}
