-- Alerts for signed-in members: fixture and result changes for their team,
-- and the outcome of anything they asked admins to review.
-- Rows are written only by the triggers below (security definer). Members can
-- read their own alerts and mark them read; nobody else can see them.

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in (
    'fixture_added', 'fixture_moved', 'fixture_postponed', 'fixture_cancelled', 'fixture_rescheduled',
    'result_posted', 'result_corrected', 'result_submitted',
    'team_request', 'result_review', 'stats_review', 'logo_review'
  )),
  title text not null check (char_length(title) <= 160),
  body text check (body is null or char_length(body) <= 500),
  link text check (link is null or link ~ '^/[A-Za-z0-9/_?=&.-]*$'),
  match_id uuid references public.matches (id) on delete cascade,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_created on public.notifications (user_id, created_at desc);
create index if not exists notifications_user_unread on public.notifications (user_id) where read_at is null;

alter table public.notifications enable row level security;

drop policy if exists "notifications: own reads" on public.notifications;
create policy "notifications: own reads" on public.notifications
  for select to authenticated using (user_id = (select auth.uid()));

revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;

/* ---------- Helpers ---------- */

-- Kickoff in UK time, e.g. "Sat 20 Dec, 20:00 UK".
create or replace function public.private_kickoff_label(p_at timestamptz)
returns text language sql immutable set search_path = '' as $$
  select to_char(p_at at time zone 'Europe/London', 'Dy DD Mon, HH24:MI') || ' UK';
$$;

-- One alert to every current member of the given teams (each person once).
create or replace function public.private_notify_teams(p_teams uuid[], p_kind text, p_title text, p_body text, p_link text, p_match uuid)
returns void language sql security definer set search_path = '' as $$
  insert into public.notifications (user_id, kind, title, body, link, match_id)
  select distinct tm.user_id, p_kind, left(p_title, 160), left(p_body, 500), p_link, p_match
    from public.team_memberships tm
   where tm.team_id = any (p_teams) and tm.ended_at is null;
$$;

create or replace function public.private_notify_user(p_user uuid, p_kind text, p_title text, p_body text, p_link text, p_match uuid default null)
returns void language sql security definer set search_path = '' as $$
  insert into public.notifications (user_id, kind, title, body, link, match_id)
  select p_user, p_kind, left(p_title, 160), left(p_body, 500), p_link, p_match
   where p_user is not null;
$$;

revoke all on function public.private_kickoff_label(timestamptz) from public, anon, authenticated;
revoke all on function public.private_notify_teams(uuid[], text, text, text, text, uuid) from public, anon, authenticated;
revoke all on function public.private_notify_user(uuid, text, text, text, text, uuid) from public, anon, authenticated;

/* ---------- Fixtures and results ---------- */

-- Players only hear about published matches, the same ones they can see on the site.
create or replace function public.notify_match_change()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_home text; v_away text; v_vs text; v_when text; v_teams uuid[];
  v_was_visible boolean;
begin
  if not new.published then return null; end if;
  v_was_visible := tg_op = 'UPDATE' and old.published;

  select name into v_home from public.teams where id = new.home_team_id;
  select name into v_away from public.teams where id = new.away_team_id;
  v_vs := coalesce(v_home, 'Home') || ' vs ' || coalesce(v_away, 'Away');
  v_when := public.private_kickoff_label(new.kickoff_at);
  v_teams := array[new.home_team_id, new.away_team_id];

  -- Newly visible: a new fixture, or a result published straight away.
  if not v_was_visible then
    if new.status = 'played' then
      perform public.private_notify_teams(v_teams, 'result_posted', 'Result: ' || coalesce(v_home, 'Home') || ' ' || new.home_score || '-' || new.away_score || ' ' || coalesce(v_away, 'Away'),
        new.competition, '/fixtures', new.id);
    else
      perform public.private_notify_teams(v_teams, 'fixture_added', 'New fixture: ' || v_vs,
        new.competition || ' · ' || v_when, '/fixtures', new.id);
    end if;
    return null;
  end if;

  -- Result posted or corrected.
  if new.status = 'played' and old.status <> 'played' then
    perform public.private_notify_teams(v_teams, 'result_posted', 'Result: ' || coalesce(v_home, 'Home') || ' ' || new.home_score || '-' || new.away_score || ' ' || coalesce(v_away, 'Away'),
      new.competition, '/fixtures', new.id);
  elsif new.status = 'played' and (new.home_score, new.away_score) is distinct from (old.home_score, old.away_score) then
    perform public.private_notify_teams(v_teams, 'result_corrected', 'Result corrected: ' || coalesce(v_home, 'Home') || ' ' || new.home_score || '-' || new.away_score || ' ' || coalesce(v_away, 'Away'),
      'Was ' || old.home_score || '-' || old.away_score || coalesce('. Reason: ' || new.correction_reason, ''), '/fixtures', new.id);
  elsif old.status = 'played' and new.status <> 'played' then
    perform public.private_notify_teams(v_teams, 'result_corrected', 'Result removed: ' || v_vs,
      'The ' || old.home_score || '-' || old.away_score || ' result was taken off' || coalesce('. Reason: ' || new.correction_reason, '.'), '/fixtures', new.id);
  -- Status changes on a fixture that hasn't been played.
  elsif new.status = 'postponed' and old.status <> 'postponed' then
    perform public.private_notify_teams(v_teams, 'fixture_postponed', 'Postponed: ' || v_vs, new.competition || ' · was ' || public.private_kickoff_label(old.kickoff_at), '/fixtures', new.id);
  elsif new.status = 'cancelled' and old.status <> 'cancelled' then
    perform public.private_notify_teams(v_teams, 'fixture_cancelled', 'Cancelled: ' || v_vs, new.competition, '/fixtures', new.id);
  elsif new.status = 'scheduled' and old.status in ('postponed', 'cancelled') then
    perform public.private_notify_teams(v_teams, 'fixture_rescheduled', 'Back on: ' || v_vs, new.competition || ' · ' || v_when, '/fixtures', new.id);
  elsif new.kickoff_at is distinct from old.kickoff_at and new.status in ('scheduled', 'postponed') then
    perform public.private_notify_teams(v_teams, 'fixture_moved', 'Kickoff moved: ' || v_vs,
      'Now ' || v_when || ' (was ' || public.private_kickoff_label(old.kickoff_at) || ')', '/fixtures', new.id);
  end if;

  -- The teams themselves changed: tell anyone newly involved about the fixture.
  if new.status <> 'played' and (new.home_team_id, new.away_team_id) is distinct from (old.home_team_id, old.away_team_id) then
    perform public.private_notify_teams(
      array(select unnest(v_teams) except select unnest(array[old.home_team_id, old.away_team_id])),
      'fixture_added', 'New fixture: ' || v_vs, new.competition || ' · ' || v_when, '/fixtures', new.id);
  end if;
  return null;
end $$;

drop trigger if exists matches_notify on public.matches;
create trigger matches_notify after insert or update on public.matches
  for each row execute function public.notify_match_change();

/* ---------- Results a manager submits ---------- */

-- When one side submits a result, the other side's manager hears about it so they can check it.
create or replace function public.notify_result_submission()
returns trigger language plpgsql security definer set search_path = '' as $$
declare m public.matches; v_home text; v_away text; v_other uuid; v_manager uuid;
begin
  select * into m from public.matches where id = new.match_id;
  select name into v_home from public.teams where id = m.home_team_id;
  select name into v_away from public.teams where id = m.away_team_id;

  if tg_op = 'INSERT' then
    v_other := case when new.team_id = m.home_team_id then m.away_team_id else m.home_team_id end;
    select manager_id into v_manager from public.teams where id = v_other;
    if v_manager is distinct from new.submitted_by then
      perform public.private_notify_user(v_manager, 'result_submitted',
        'Result submitted: ' || coalesce(v_home, 'Home') || ' ' || new.home_score || '-' || new.away_score || ' ' || coalesce(v_away, 'Away'),
        'Your opponents sent this score to the admins. Contact us if it is wrong.', '/profile', m.id);
    end if;
  elsif old.status = 'pending' and new.status in ('approved', 'rejected') then
    perform public.private_notify_user(new.submitted_by, 'result_review',
      case new.status when 'approved' then 'Result approved: ' else 'Result not approved: ' end
        || coalesce(v_home, 'Home') || ' ' || new.home_score || '-' || new.away_score || ' ' || coalesce(v_away, 'Away'),
      new.review_note, '/profile', m.id);
  end if;
  return null;
end $$;

drop trigger if exists result_submissions_notify on public.result_submissions;
create trigger result_submissions_notify after insert or update on public.result_submissions
  for each row execute function public.notify_result_submission();

/* ---------- Player stats a manager submits ---------- */

create or replace function public.notify_stats_review()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_home text; v_away text;
begin
  if not (old.status = 'pending' and new.status in ('approved', 'rejected')) then return null; end if;
  select h.name, a.name into v_home, v_away
    from public.matches m
    left join public.teams h on h.id = m.home_team_id
    left join public.teams a on a.id = m.away_team_id
   where m.id = new.match_id;
  perform public.private_notify_user(new.submitted_by, 'stats_review',
    case new.status when 'approved' then 'Player stats approved: ' else 'Player stats not approved: ' end
      || coalesce(v_home, 'Home') || ' vs ' || coalesce(v_away, 'Away'),
    new.review_note, '/profile', new.match_id);
  return null;
end $$;

drop trigger if exists stat_submissions_notify on public.stat_submissions;
create trigger stat_submissions_notify after update of status on public.stat_submissions
  for each row execute function public.notify_stats_review();

/* ---------- Team requests ---------- */

create or replace function public.notify_team_request()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_team text;
begin
  if not (old.status = 'pending' and new.status in ('approved', 'rejected')) then return null; end if;
  select name into v_team from public.teams where id = new.team_id;
  v_team := coalesce(v_team, new.requested_team_name, 'the team');
  perform public.private_notify_user(new.user_id, 'team_request',
    case new.status when 'approved' then 'You are now on ' || v_team else 'Your request to join ' || v_team || ' was not approved' end,
    new.review_note, '/profile');
  return null;
end $$;

drop trigger if exists team_requests_notify on public.team_requests;
create trigger team_requests_notify after update of status on public.team_requests
  for each row execute function public.notify_team_request();

/* ---------- Team logo requests ---------- */

create or replace function public.notify_logo_review()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not (old.status = 'pending' and new.status in ('approved', 'rejected')) then return null; end if;
  perform public.private_notify_user(new.user_id, 'logo_review',
    case new.status when 'approved' then 'Your new team logo is live' else 'Your team logo was not approved' end,
    new.review_note, '/profile');
  return null;
end $$;

drop trigger if exists logo_requests_notify on public.logo_requests;
create trigger logo_requests_notify after update of status on public.logo_requests
  for each row execute function public.notify_logo_review();

revoke all on function public.notify_match_change() from public, anon, authenticated;
revoke all on function public.notify_result_submission() from public, anon, authenticated;
revoke all on function public.notify_stats_review() from public, anon, authenticated;
revoke all on function public.notify_team_request() from public, anon, authenticated;
revoke all on function public.notify_logo_review() from public, anon, authenticated;

/* ---------- Reading alerts ---------- */

-- Marks the signed-in member's alerts read: the ones given, or all of them when p_ids is null.
create or replace function public.mark_notifications_read(p_ids uuid[] default null)
returns void language sql security definer set search_path = '' as $$
  update public.notifications set read_at = now()
   where user_id = auth.uid() and read_at is null and (p_ids is null or id = any (p_ids));
$$;

revoke all on function public.mark_notifications_read(uuid[]) from public, anon;
grant execute on function public.mark_notifications_read(uuid[]) to authenticated;
