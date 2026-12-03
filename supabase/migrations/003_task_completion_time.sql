begin;
alter table public.tasks add column completed_at timestamptz;
create function public.track_task_completion() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status <> 'Completed' then
    new.completed_at := null;
  elsif tg_op = 'INSERT' then
    new.completed_at := now();
  elsif old.status is distinct from new.status then
    new.completed_at := now();
  else
    new.completed_at := old.completed_at;
  end if;
  return new;
end;
$$;
create trigger record_completion before insert or update on public.tasks
for each row execute function public.track_task_completion();
commit;