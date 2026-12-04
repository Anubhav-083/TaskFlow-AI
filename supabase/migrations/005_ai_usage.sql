begin;

create table public.ai_usage (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  usage_day date not null default ((now() at time zone 'UTC')::date),
  slot smallint not null check (slot between 1 and 20),
  primary key (user_id, usage_day, slot)
);

alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from public, anon, authenticated;
grant select, insert (slot) on public.ai_usage to authenticated;
create policy read_own_usage on public.ai_usage for select to authenticated
  using (user_id = (select auth.uid()));
create policy insert_own_usage on public.ai_usage for insert to authenticated
  with check (user_id = (select auth.uid()) and usage_day = (now() at time zone 'UTC')::date);

-- Concurrent callers contend on the primary key before making a provider request.
create function public.reserve_ai_request() returns boolean
language plpgsql security invoker set search_path = '' as $$
begin
  for candidate in 1..20 loop
    insert into public.ai_usage (slot) values (candidate) on conflict do nothing;
    if found then return true; end if;
  end loop;
  return false;
end;
$$;
revoke all on function public.reserve_ai_request() from public, anon;
grant execute on function public.reserve_ai_request() to authenticated;

commit;
