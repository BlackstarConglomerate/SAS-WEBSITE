# Slick and Supreme Gaming website

The website for the SAS Gaming EA SPORTS FC 27 Clubs league: league tables, fixtures and results, leaderboards, past winners, news, player accounts and (coming) paid competition entry and an admin dashboard.

## Status

| Phase | What | Status |
| --- | --- | --- |
| 1 | Foundation and design: brand, header, navigation, footer, mobile menu | Done |
| 2 | All 10 public pages with clearly labelled sample data | Done |
| 3 | Accounts and profiles (Supabase Auth): sign-up with gaming IDs and required team | Done |
| 4 | Admin dashboard (`/admin`) and live data | Done |
| 5 | Paid competitions (Stripe) | Planned |
| 6 | Launch checks, contact form, custom domain, Supabase email sender (SMTP) | Planned |

## What is real and what is sample data

- **Real:** past winners and player awards (from the SAS Wall of Winners and Wall of Honours graphics), team names and logos, player and trophy graphics.
- **Live from the database:** league tables, fixtures, results and leaderboards, entered by admins at `/admin`.
- **Sample, for layout only:** news articles. These are marked with a gold "Sample" badge on the site and `sample: true` in `src/lib/data.ts`.
- **Preview only:** the contact form does not send anything yet.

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

## Accounts and database

Accounts use the website's own Supabase project (`idzesrzrpddwmhmaenjq`), separate from the SAS app. Schema changes are applied as Supabase migrations (see Database → Migrations in the Supabase dashboard).

| Table | What it holds | Who can read |
| --- | --- | --- |
| `profiles` | Name, display name, gaming IDs, socials, role | The player and admins |
| `teams` | Admin-managed team list with logos | Everyone |
| `team_memberships` | Each player's current and past teams | Everyone |
| `team_requests` | Join, transfer and missing-team requests waiting for an admin | The player and admins |

- Signing up creates the profile and the team request in one step (database trigger on new accounts).
- Players change teams through `request_team()`; only admins can approve, which happens in the admin dashboard.
- Players cannot make themselves admins. Grant admin in the Supabase SQL editor: `update profiles set role = 'admin' where id = '<user id>';`
- `public_players()` returns gaming names and current team only, for leaderboards.

Optional environment variables (defaults point at the project above): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
