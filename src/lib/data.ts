/**
 * Content for the public pages.
 *
 * Past winners and player awards come from the SAS Wall of Winners and Wall of Honours graphics.
 * Everything marked `sample: true` (Season 6 standings, fixtures, results, leaderboards and news)
 * is placeholder data for layout only. In phase 4 it is replaced by live data that admins
 * manage from the dashboard.
 */

export type Team = {
  id: string;
  name: string;
  short: string;
  logo?: string;
};

export const teams: Team[] = [
  { id: "900-block", name: "900 Block", short: "900", logo: "/images/teams/900-block-logo.webp" },
  { id: "carnivores", name: "Carnivores", short: "CAR", logo: "/images/teams/carnivores-logo-new.webp" },
  { id: "chicken-musiala", name: "Chicken Musiala", short: "CHM", logo: "/images/teams/chicken-musiala-logo.webp" },
  { id: "fc-b9", name: "FC B9", short: "FB9", logo: "/images/teams/fc-b9-logo.webp" },
  { id: "fc-stickdrift", name: "FC Stickdrift", short: "STD", logo: "/images/teams/stick-drift-logo.webp" },
  { id: "free-agents", name: "Free Agents FC", short: "FAG", logo: "/images/teams/free-agents-logo.webp" },
  { id: "gherkin-jurkers", name: "Gherkin Jurkers", short: "GHJ", logo: "/images/teams/gherkin-jurkers.webp" },
  { id: "ka-gamers", name: "KA Gamers", short: "KAG", logo: "/images/teams/ka-gamers-logo.webp" },
  { id: "lallus-united", name: "Lallus United", short: "LAL", logo: "/images/teams/lallus-united-logo.webp" },
  { id: "mortifera", name: "Mortifera", short: "MOR", logo: "/images/teams/mortifera-logo.webp" },
  { id: "motouchedus", name: "MoTouchedUs FC", short: "MTU", logo: "/images/teams/motouchedus-logo.webp" },
  { id: "oldboyz", name: "Oldboyz FC", short: "OBZ", logo: "/images/teams/oldboys-logo.webp" },
  { id: "old-time-gamers", name: "Old Time Gamers", short: "OTG", logo: "/images/teams/otg-logo.webp" },
  { id: "paid-in-full", name: "Paid In Full", short: "PIF", logo: "/images/teams/paid-in-full-logo.webp" },
  { id: "real-stepperz", name: "Real Stepperz FC", short: "RSZ", logo: "/images/teams/real-steppers-logo.webp" },
  { id: "reform-x", name: "Reform X", short: "RFX", logo: "/images/teams/reform-x-logo.webp" },
  { id: "rxd", name: "RxD", short: "RXD", logo: "/images/teams/remz-x-deans-new-logo.webp" },
  { id: "sg-spartans", name: "Southgate Spartans", short: "SGS", logo: "/images/teams/sg-spartans-logo.webp" },
  { id: "tug-life", name: "Tug Life", short: "TUG", logo: "/images/teams/tug-life-logo.webp" },
  { id: "reality", name: "Reality", short: "REA" },
];

export const teamById = (id: string) => teams.find((t) => t.id === id);

/* ---------- League table (sample) ---------- */

type RawRow = { team: string; w: number; d: number; l: number; gf: number; ga: number };

export type StandingRow = RawRow & {
  pos: number;
  played: number;
  gd: number;
  pts: number;
  form: ("W" | "D" | "L")[];
};

function buildTable(rows: RawRow[], forms: string[]): StandingRow[] {
  return rows
    .map((r, i) => ({
      ...r,
      played: r.w + r.d + r.l,
      gd: r.gf - r.ga,
      pts: r.w * 3 + r.d,
      form: forms[i].split("") as ("W" | "D" | "L")[],
      pos: 0,
    }))
    .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf)
    .map((r, i) => ({ ...r, pos: i + 1 }));
}

export const currentSeason = { name: "Season 6", game: "EA SPORTS FC 27", sample: true };

export const divisions = [
  {
    id: "premier",
    name: "Premier Division",
    sample: true,
    table: buildTable(
      [
        { team: "reform-x", w: 7, d: 1, l: 1, gf: 24, ga: 9 },
        { team: "old-time-gamers", w: 6, d: 2, l: 1, gf: 21, ga: 11 },
        { team: "mortifera", w: 6, d: 1, l: 2, gf: 19, ga: 10 },
        { team: "carnivores", w: 5, d: 2, l: 2, gf: 18, ga: 12 },
        { team: "rxd", w: 5, d: 1, l: 3, gf: 17, ga: 13 },
        { team: "paid-in-full", w: 4, d: 2, l: 3, gf: 15, ga: 14 },
        { team: "ka-gamers", w: 3, d: 3, l: 3, gf: 13, ga: 13 },
        { team: "gherkin-jurkers", w: 3, d: 1, l: 5, gf: 12, ga: 17 },
        { team: "sg-spartans", w: 2, d: 2, l: 5, gf: 10, ga: 18 },
        { team: "900-block", w: 1, d: 1, l: 7, gf: 7, ga: 22 },
      ],
      ["WWDWW", "WDWWL", "LWWWD", "WWLDW", "WLWLW", "DWLWD", "DDWLW", "LLWDL", "LDLWL", "LLDLL"],
    ),
  },
  {
    id: "championship",
    name: "Championship",
    sample: true,
    table: buildTable(
      [
        { team: "lallus-united", w: 6, d: 1, l: 1, gf: 20, ga: 8 },
        { team: "fc-b9", w: 5, d: 2, l: 1, gf: 17, ga: 9 },
        { team: "motouchedus", w: 5, d: 0, l: 3, gf: 16, ga: 12 },
        { team: "tug-life", w: 4, d: 2, l: 2, gf: 14, ga: 11 },
        { team: "chicken-musiala", w: 3, d: 2, l: 3, gf: 13, ga: 13 },
        { team: "oldboyz", w: 3, d: 1, l: 4, gf: 11, ga: 14 },
        { team: "free-agents", w: 2, d: 2, l: 4, gf: 10, ga: 15 },
        { team: "real-stepperz", w: 2, d: 1, l: 5, gf: 9, ga: 16 },
        { team: "fc-stickdrift", w: 1, d: 1, l: 6, gf: 7, ga: 19 },
      ],
      ["WWWDW", "WDWWD", "WLWWL", "DWWLD", "LWDWL", "WLLDW", "DLWLD", "LLWLD", "LLDLL"],
    ),
  },
];

/* ---------- Fixtures and results (sample) ---------- */

export type Match = {
  id: string;
  home: string;
  away: string;
  date: string; // ISO date
  time: string; // UK time
  competition: string;
  status: "upcoming" | "played";
  homeScore?: number;
  awayScore?: number;
};

export const fixtures: Match[] = [
  { id: "f1", home: "reform-x", away: "old-time-gamers", date: "2026-12-19", time: "20:00", competition: "Premier Division", status: "upcoming" },
  { id: "f2", home: "mortifera", away: "carnivores", date: "2026-12-19", time: "21:00", competition: "Premier Division", status: "upcoming" },
  { id: "f3", home: "lallus-united", away: "fc-b9", date: "2026-12-20", time: "19:30", competition: "Championship", status: "upcoming" },
  { id: "f4", home: "rxd", away: "paid-in-full", date: "2026-12-20", time: "20:30", competition: "Premier Division", status: "upcoming" },
  { id: "f5", home: "tug-life", away: "motouchedus", date: "2026-12-21", time: "20:00", competition: "Championship", status: "upcoming" },
  { id: "f6", home: "ka-gamers", away: "gherkin-jurkers", date: "2026-12-21", time: "21:00", competition: "SAS Cup", status: "upcoming" },
];

export const results: Match[] = [
  { id: "r1", home: "old-time-gamers", away: "mortifera", date: "2026-12-14", time: "20:00", competition: "Premier Division", status: "played", homeScore: 3, awayScore: 2 },
  { id: "r2", home: "carnivores", away: "reform-x", date: "2026-12-14", time: "21:00", competition: "Premier Division", status: "played", homeScore: 1, awayScore: 1 },
  { id: "r3", home: "fc-b9", away: "tug-life", date: "2026-12-13", time: "20:00", competition: "Championship", status: "played", homeScore: 2, awayScore: 0 },
  { id: "r4", home: "paid-in-full", away: "sg-spartans", date: "2026-12-13", time: "21:00", competition: "Premier Division", status: "played", homeScore: 4, awayScore: 1 },
  { id: "r5", home: "chicken-musiala", away: "lallus-united", date: "2026-12-12", time: "20:30", competition: "Championship", status: "played", homeScore: 0, awayScore: 2 },
  { id: "r6", home: "900-block", away: "rxd", date: "2026-12-12", time: "21:30", competition: "Premier Division", status: "played", homeScore: 1, awayScore: 3 },
];

/* ---------- Leaderboards (sample) ---------- */

export type PlayerStat = {
  gamertag: string;
  team: string;
  position: string;
  apps: number;
  goals: number;
  assists: number;
  cleanSheets: number;
  rating: number;
  image?: string;
};

export const players: PlayerStat[] = [
  { gamertag: "Adzinho", team: "reform-x", position: "CAM", apps: 9, goals: 11, assists: 8, cleanSheets: 0, rating: 8.7, image: "/images/players/adzhino-pic.webp" },
  { gamertag: "Jake", team: "reform-x", position: "ST", apps: 9, goals: 14, assists: 3, cleanSheets: 0, rating: 8.5, image: "/images/players/jake-pic.webp" },
  { gamertag: "Stipan", team: "reform-x", position: "CM", apps: 9, goals: 5, assists: 10, cleanSheets: 0, rating: 8.3, image: "/images/players/stipan-pic.webp" },
  { gamertag: "Dan Pike", team: "rxd", position: "CAM", apps: 9, goals: 7, assists: 9, cleanSheets: 0, rating: 8.2, image: "/images/players/dan-pike-wirtz.webp" },
  { gamertag: "Linaldo", team: "carnivores", position: "LW", apps: 8, goals: 8, assists: 5, cleanSheets: 0, rating: 7.9, image: "/images/players/lin-pic.webp" },
  { gamertag: "Tai", team: "old-time-gamers", position: "CB", apps: 9, goals: 1, assists: 1, cleanSheets: 4, rating: 7.8, image: "/images/players/tai.webp" },
  { gamertag: "Joe30", team: "old-time-gamers", position: "ST", apps: 9, goals: 12, assists: 2, cleanSheets: 0, rating: 7.8 },
  { gamertag: "Mbandz", team: "reform-x", position: "RW", apps: 9, goals: 6, assists: 7, cleanSheets: 0, rating: 7.7 },
  { gamertag: "Brent", team: "mortifera", position: "CM", apps: 9, goals: 4, assists: 6, cleanSheets: 0, rating: 7.6 },
  { gamertag: "MessyFTG", team: "carnivores", position: "CAM", apps: 9, goals: 5, assists: 7, cleanSheets: 0, rating: 7.5 },
  { gamertag: "Zizou", team: "mortifera", position: "LW", apps: 8, goals: 6, assists: 4, cleanSheets: 0, rating: 7.4 },
  { gamertag: "Buckley", team: "paid-in-full", position: "CM", apps: 9, goals: 3, assists: 6, cleanSheets: 0, rating: 7.3 },
];

/* ---------- Past winners (from the SAS Wall of Winners graphic) ---------- */

export type SeasonWinners = {
  season: number;
  game: string;
  playoffChampion: string;
  cupWinner: string;
  regularSeasonChampion: string;
  ballonDor: string;
};

export const seasonWinners: SeasonWinners[] = [
  { season: 5, game: "EA SPORTS FC 26", playoffChampion: "Reform X", cupWinner: "Old Time Gamers", regularSeasonChampion: "Reform X", ballonDor: "Adzinho" },
  { season: 4, game: "EA SPORTS FC 26", playoffChampion: "Mortifera", cupWinner: "KA Gamers", regularSeasonChampion: "Paid In Full", ballonDor: "Brent" },
  { season: 3, game: "EA SPORTS FC 26", playoffChampion: "Carnivores", cupWinner: "Gherkin Jurkers", regularSeasonChampion: "Paid In Full", ballonDor: "Ds23-x" },
  { season: 2, game: "EA SPORTS FC 26", playoffChampion: "RxD", cupWinner: "Slick and Supreme", regularSeasonChampion: "Carnivores", ballonDor: "Dan Pike" },
  { season: 1, game: "EA SPORTS FC 26", playoffChampion: "Reality", cupWinner: "RxD", regularSeasonChampion: "BDL (West) and Remz x Deans (East)", ballonDor: "Joe30" },
];

/* ---------- Player awards (from the SAS Wall of Honours graphic) ---------- */

export const awardCategories = [
  "Ballon d'Or",
  "Best Central Midfielder",
  "Best Wide Player",
  "Best Creator",
  "Best Striker",
  "Best Manager",
] as const;

export const playerAwards: { season: number; winners: string[] }[] = [
  { season: 5, winners: ["Adzinho", "Tim", "Mbandz", "Stipan", "Jake", "O'Hara"] },
  { season: 4, winners: ["Brent", "Sxm1sTic", "Zizou", "Buckley", "Joe30", "Pimiros"] },
  { season: 3, winners: ["Ds23-x", "Tao", "Brandon", "MessyFTG", "Joe30", "Linaldo"] },
  { season: 2, winners: ["Dan Pike", "Salzeey", "Canales", "MessyFTG", "Joe30", "Linaldo"] },
  { season: 1, winners: ["Joe30", "Pimiros", "James H", "Dan Pike", "Joe30", "Kaiser"] },
];

/* ---------- News (sample) ---------- */

export type NewsItem = {
  slug: string;
  title: string;
  summary: string;
  date: string;
  category: "SAS Gaming" | "EAFC 27" | "Competitions";
  image: string;
  sample: true;
};

export const news: NewsItem[] = [
  {
    slug: "season-6-kicks-off",
    title: "Season 6 kicks off on EA SPORTS FC 27",
    summary: "Two divisions, a cup and the playoffs. Here is everything you need to know before the first whistle.",
    date: "2026-12-10",
    category: "SAS Gaming",
    image: "/images/trophies/sas-playoff-trophy-main-prize.webp",
    sample: true,
  },
  {
    slug: "reform-x-double",
    title: "Reform X complete the Season 5 double",
    summary: "Regular season champions and playoff champions. O'Hara's side made history on FC 26.",
    date: "2026-11-28",
    category: "Competitions",
    image: "/images/winners/reform-x-title-holders.webp",
    sample: true,
  },
  {
    slug: "conference-cup",
    title: "MoneyManMics lifts the Conference Cup",
    summary: "A tense final settled late. The Conference Cup heads home with MoneyManMics.",
    date: "2026-11-20",
    category: "Competitions",
    image: "/images/winners/moneymanmics-holding-conference-cup.webp",
    sample: true,
  },
  {
    slug: "wall-of-honours",
    title: "The Wall of Honours is updated",
    summary: "Adzinho takes the Season 5 Ballon d'Or. See every award winner from Season 1 to Season 5.",
    date: "2026-11-15",
    category: "SAS Gaming",
    image: "/images/honours/sas-seasons-wall-of-honor.webp",
    sample: true,
  },
  {
    slug: "fc27-clubs-tips",
    title: "FC 27 Clubs: five things to know before Season 6",
    summary: "New playstyles, chemistry changes and what they mean for competitive Clubs.",
    date: "2026-11-05",
    category: "EAFC 27",
    image: "/images/players/chatgpt-image-jul-12-2026-12-05-51-pm.webp",
    sample: true,
  },
];

/* ---------- Carousel ---------- */

export const slides = [
  {
    title: "Season 6 is live",
    text: "EA SPORTS FC 27 Clubs. Two divisions, the SAS Cup and the playoffs.",
    href: "/league-table",
    cta: "View the table",
    image: "/images/trophies/sas-playoff-trophy-main-prize.webp",
  },
  {
    title: "Reform X: Season 5 champions",
    text: "Regular season and playoff champions. See every past winner.",
    href: "/past-winners",
    cta: "Past winners",
    image: "/images/winners/reform-x-title-holders.webp",
  },
  {
    title: "Who is top of the charts?",
    text: "Goals, assists and ratings for every registered player.",
    href: "/leaderboards",
    cta: "Leaderboards",
    image: "/images/winners/ohara-holding-reg-season-title.webp",
  },
  {
    title: "Fixtures and results",
    text: "Every match this week, and every score from the last.",
    href: "/fixtures",
    cta: "See fixtures",
    image: "/images/winners/moneymanmics-holding-conference-cup.webp",
  },
];

export const site = {
  name: "Slick and Supreme Gaming",
  short: "SAS Gaming",
  slogan: "Play Slick and Rise Supreme",
};

/** Player graphics from the SAS assets folder, matched to leaderboard names (case-insensitive). */
export const playerImages: Record<string, string> = {
  adzinho: "/images/players/adzhino-pic.webp",
  jake: "/images/players/jake-pic.webp",
  stipan: "/images/players/stipan-pic.webp",
  "dan pike": "/images/players/dan-pike-wirtz.webp",
  danpike: "/images/players/dan-pike-wirtz.webp",
  linaldo: "/images/players/lin-pic.webp",
  tai: "/images/players/tai.webp",
};

export const playerImage = (name: string) => playerImages[name.trim().toLowerCase()];

/** SAS Super League Season 6 format, team membership and prizes, as set by the league. */
export const superLeague = {
  name: "SAS Super League",
  season: "Season 6",
  entryFee: 50,
  deposit: 50,
  competitions: [
    { name: "Regular season", text: "Every team plays each other once. The top 60% qualify for the playoffs, the next 30% go to the Conference Cup and the bottom 10% are relegated.", href: "/league-table", prizes: ["Winner £400", "Runner-up £150"] },
    { name: "Conference Cup", text: "Teams that miss the playoffs but avoid relegation play a knockout. The winner takes the last playoff spot.", href: "/fixtures", prizes: ["Winner £150"] },
    { name: "Playoffs", text: "A seeded knockout for the Season 6 crown. Best of three every round. Played last.", href: "/fixtures", prizes: ["Champion £800", "Runner-up £300"] },
  ],
  awards: ["Ballon d'Or £100", "Manager of the Year £20", "Striker, Creator, Wide Player and Central Midfielder of the Year £20 each"],
  order: "Regular season first, then the Conference Cup, then the playoffs.",
  registrationDeadline: "9 January 2027",
  startDate: "11 January 2027",
  rules: [
    "Membership is per team: a £50 season membership fee plus a £50 refundable participation deposit, paid together (£100).",
    "One membership covers your team's place in the regular season, the Conference Cup and the playoffs.",
    "The £50 participation deposit is refunded once your team completes all its regular season fixtures and follows the community rules. Teams that don't, lose the deposit.",
    "Teams that leave before the season starts get a full refund. Teams that leave after it starts get no refund.",
  ],
  membershipBenefits: [
    "A place in an established EAFC Clubs gaming community",
    "Organised, structured fixtures all season, with home and away and streamed matches",
    "League tables, player stats, rankings and leaderboards on this website",
    "Community events and end-of-season awards",
    "Ongoing support from the league admins on Discord",
  ],
  prizeFunding: "Prizes are funded by SAS Gaming and its sponsors, separately from membership fees.",
};

/** Who runs the league, shown in the terms and privacy policy. */
export const legal = {
  operator: "Slick and Supreme Gaming Limited",
  email: "info@slickandsupreme.com",
  address: "310 High Road, London N22 8JR",
  updated: "17 December 2026",
};
