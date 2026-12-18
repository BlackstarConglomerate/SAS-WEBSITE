-- Public squad list for team pages: display names of a team's current registered members only.
create or replace function public.public_team_squad(p_team uuid)
returns table(display_name text, joined_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select p.display_name, tm.started_at
    from public.team_memberships tm
    join public.profiles p on p.id = tm.user_id
   where tm.team_id = p_team and tm.ended_at is null and coalesce(trim(p.display_name), '') <> ''
   order by lower(p.display_name);
$$;
revoke all on function public.public_team_squad(uuid) from public;
grant execute on function public.public_team_squad(uuid) to anon, authenticated;
