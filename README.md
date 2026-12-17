# Slick and Supreme Gaming website

The website for the SAS Gaming EA SPORTS FC 27 Clubs league: league tables, fixtures and results, leaderboards, past winners, news, player accounts, paid competition entry and an admin dashboard.

## Status

| Phase | What | Status |
| --- | --- | --- |
| 1 | Foundation and design: brand, header, navigation, footer, mobile menu | Done |
| 2 | All 10 public pages with clearly labelled sample data | Done |
| 3 | Accounts and profiles (Supabase Auth): sign-up with gaming IDs and required team | Done |
| 4 | Admin dashboard (`/admin`) and live data | Done |
| 5 | Paid competitions (Stripe Checkout, deposits and refunds) | Done (live since 17 Dec 2026) |
| 6 | Security review, contact form and inbox, accessibility checks: done. Custom domain www.slickandsupreme.com, Resend SMTP, Stripe live keys: done | Done |

## What is real and what is sample data

- **Real:** past winners and player awards (from the SAS Wall of Winners and Wall of Honours graphics), team names and logos, player and trophy graphics.
- **Live from the database:** league tables, fixtures, results and leaderboards, entered by admins at `/admin`.
- **Sample, for layout only:** news articles. These are marked with a gold "Sample" badge on the site and `sample: true` in `src/lib/data.ts`.
- **Contact form:** messages land in the admin Contact inbox (rate limited).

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

## Launch checklist

1. **Domain:** buy it, then add it in Vercel (sas-gaming, then Settings, then Domains) and set `NEXT_PUBLIC_SITE_URL` to it. In Supabase, go to Authentication, then URL Configuration, and add the domain to the Site URL and Redirect URLs.
2. **Email sender (SMTP):** Supabase's built-in email is rate limited. Add an SMTP provider (for example Resend) under Authentication, then Emails, then SMTP settings.
3. **Stripe live mode:** finish Stripe's payout tasks, then create a live webhook to `https://<domain>/api/stripe/webhook` with the same 4 `checkout.session.*` events. Swap `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in Vercel for the live values and redeploy.
4. **Supabase:** turn on leaked password protection (Authentication, then Policies), which needs the Pro plan.
5. **Legal:** add terms, privacy policy and competition rules pages before taking real money.

See `docs/APP_HANDOVER.md` for connecting the mobile app.

## Analytics

- **Vercel Web Analytics** is on for the sas-gaming project. It is cookieless, so it runs for every visitor. See the Analytics tab in Vercel.
- **Google Analytics 4** (account "Slick and Supreme Gaming", property "SAS Gaming website", stream "SAS website") loads only after a visitor presses Accept on the cookie banner. Its measurement ID is set in Vercel as `NEXT_PUBLIC_GA_ID`; remove that variable to switch GA and the banner off.
