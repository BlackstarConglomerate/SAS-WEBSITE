# Connecting the SAS app to the website's backend

The website and the future app share one Supabase project (`idzesrzrpddwmhmaenjq`, eu-west-1). The app signs in to the same accounts and reads the same data, so nothing needs rebuilding.

## Connect

- URL: `https://idzesrzrpddwmhmaenjq.supabase.co`
- Use the **publishable** key in the app. Never ship the secret key in an app.
- Sign in with `supabase.auth.signInWithPassword` (email and password). Sign-up must send the same metadata as the website (`first_name`, `surname`, gaming IDs, `team_id` or `requested_team_name`). The `handle_new_user` trigger then builds the profile and team request.

## Data the app can read

| What | Where | Who can read |
| --- | --- | --- |
| Current season, points rules, entry prices | `seasons` (`is_current = true`) | Everyone |
| Divisions and their teams | `divisions`, `division_teams` | Everyone |
| League table | `standings` view (already sorted, `position` column) | Everyone |
| Fixtures and results | `matches` (published only for players) | Everyone |
| Player leaderboards | `player_stats` (published only) | Everyone |
| Teams | `teams` (`status = 'active'`) | Everyone |
| Own profile, team requests, entries | `profiles`, `team_requests`, `competition_entries` | The signed-in player |
| Alerts (fixture and result changes, review outcomes) | `notifications`, newest first; unread when `read_at` is null | The signed-in player |

## Actions

- Join or change team: `rpc('request_team', { p_team, p_team_name, p_note })`. To withdraw, use `rpc('withdraw_team_request')`.
- Mark alerts read: `rpc('mark_notifications_read', { p_ids })`, or pass `p_ids: null` for all. Database triggers write the alerts, so the app only reads them.
- Contact: `rpc('send_contact_message', { p_name, p_email, p_topic, p_message })`.
- Paid entry: `POST https://<site>/api/entries/checkout` with `Authorization: Bearer <access token>` returns a Stripe Checkout `url`; open it in a browser. Apple and Google rules apply to in-app purchases. Paying for a real-world competition entry usually counts as a physical or real-world service, but check before release.

## Rules live in the database

The points, tie-breaks, admin-only writes, result correction reasons and audit history are all enforced by Postgres (row-level security, triggers and the `standings` view). The app gets the same numbers and protections automatically. Admin work stays on the website at `/admin`.
