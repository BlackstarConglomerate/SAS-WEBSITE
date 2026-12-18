import { teams } from "./data";

/** Public team and player pages. They are not in the menu: visitors reach them by clicking a name. */
export const teamHref = (slug: string) => `/teams/${encodeURIComponent(slug)}`;
export const playerHref = (name: string) => `/players/${encodeURIComponent(name.trim())}`;

/** Old team names used on the honours graphics, mapped to today's team. */
const aliases: Record<string, string> = { "remz x deans": "rxd" };

/** The page slug for a team named on the static honours lists, if that team has a page. */
export function teamSlugByName(name: string): string | undefined {
  const key = name.trim().toLowerCase();
  return aliases[key] ?? teams.find((t) => t.name.toLowerCase() === key)?.id;
}

/** Splits an honours entry such as "BDL (West) and Remz x Deans (East)" into its teams. */
export function honourTeams(entry: string): { name: string; slug?: string }[] {
  // Only entries with regions in brackets list two teams; names like "Slick and Supreme" stay whole.
  const parts = entry.includes("(") ? entry.split(/\)\s+and\s+/i).map((p, i, all) => (i < all.length - 1 ? `${p})` : p)) : [entry];
  return parts.map((part) => {
    const name = part.trim();
    return { name, slug: teamSlugByName(name.replace(/\s*\([^)]*\)\s*$/, "")) };
  });
}
