# Slick and Supreme Gaming website

The website for the SAS Gaming EA SPORTS FC 27 Clubs league: league tables, fixtures and results, leaderboards, past winners, news, player accounts and (coming) paid competition entry and an admin dashboard.

## Status

| Phase | What | Status |
| --- | --- | --- |
| 1 | Foundation and design: brand, header, navigation, footer, mobile menu | Done |
| 2 | All 10 public pages with clearly labelled sample data | Done |
| 3 | Accounts and profiles (Supabase Auth): sign-up with gaming IDs and required team | Next |
| 4 | Admin dashboard and live data | Planned |
| 5 | Paid competitions (Stripe) | Planned |
| 6 | Launch checks, contact form, custom domain | Planned |

## What is real and what is sample data

- **Real:** past winners and player awards (from the SAS Wall of Winners and Wall of Honours graphics), team names and logos, player and trophy graphics.
- **Sample, for layout only:** Season 6 standings, fixtures, results, leaderboard stats, news articles, the example profile and the slogan. These are marked with a gold "Sample" badge on the site and `sample: true` in `src/lib/data.ts`.
- **Preview only:** the sign-up, sign-in and contact forms do not save or send anything yet.

## Pages

`/` home · `/eafc` EAFC 27 hub · `/league-table` · `/fixtures` · `/leaderboards` · `/past-winners` · `/news` · `/about` (with contact) · `/sign-in` and `/sign-up` · `/profile`

## Development

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint
```

Built with Next.js (App Router, TypeScript) and Tailwind CSS. Images live in `public/images`, resized from the original SAS assets.
