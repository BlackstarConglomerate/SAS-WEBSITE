/** Player points rules. The database works out the official totals; this mirrors it for live previews. */
export type ScoringRules = {
  motm: number;
  goal: number;
  assist: number;
  clean_sheet: number;
  possession_won: number;
  possession_lost: number;
  rating_multiplier: number;
};

export const defaultRules: ScoringRules = { motm: 5, goal: 4, assist: 4, clean_sheet: 4, possession_won: 2, possession_lost: -1, rating_multiplier: 2 };

export const ruleLabels: { key: keyof ScoringRules; label: string; hint: string }[] = [
  { key: "motm", label: "Man of the Match", hint: "points" },
  { key: "goal", label: "Goal", hint: "points each" },
  { key: "assist", label: "Assist", hint: "points each" },
  { key: "clean_sheet", label: "Clean sheet", hint: "points" },
  { key: "possession_won", label: "Possession won", hint: "points each" },
  { key: "possession_lost", label: "Possession lost", hint: "points each" },
  { key: "rating_multiplier", label: "Match rating", hint: "× rating" },
];

export type StatLine = {
  motm: boolean;
  goals: number;
  assists: number;
  clean_sheet: boolean;
  possession_won: number;
  possession_lost: number;
  rating: number;
};

export function linePoints(l: StatLine, r: ScoringRules) {
  const n = (v: unknown) => Number(v) || 0;
  const total =
    (l.motm ? n(r.motm) : 0) +
    n(l.goals) * n(r.goal) +
    n(l.assists) * n(r.assist) +
    (l.clean_sheet ? n(r.clean_sheet) : 0) +
    n(l.possession_won) * n(r.possession_won) +
    n(l.possession_lost) * n(r.possession_lost) +
    n(l.rating) * n(r.rating_multiplier);
  return Math.round(total * 10) / 10;
}
