-- Free agent list: registered players with no current team.
-- Signed-in members only. Returns only what the privacy policy says is public:
-- display name and team history. Real names, emails and gaming IDs stay private.
create or replace function public.free_agents()
returns table(display_name text, last_team_id uuid, free_since timestamptz)
language sql
stable
security definer
set search_path to 'public'
as $$
  select p.display_name,
         last_m.team_id,
         coalesce(last_m.ended_at, p.created_at)
  from public.profiles p
  left join lateral (
    select m.team_id, m.ended_at
    from public.team_memberships m
    where m.user_id = p.id and m.ended_at is not null
    order by m.ended_at desc
    limit 1
  ) last_m on true
  where auth.uid() is not null
    and not exists (select 1 from public.team_memberships c where c.user_id = p.id and c.ended_at is null)
  order by coalesce(last_m.ended_at, p.created_at) desc, p.display_name;
$$;

revoke all on function public.free_agents() from public, anon;
grant execute on function public.free_agents() to authenticated;
