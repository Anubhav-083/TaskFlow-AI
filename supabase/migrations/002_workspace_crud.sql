begin;
alter table public.tasks add column description text not null default ''
  check (char_length(description) <= 4000);
grant update (name), delete on public.projects to authenticated;
grant delete on public.tasks to authenticated;
-- The owner policies in 001 cover all operations. Limit edits to user-facing fields.
revoke update on public.tasks from authenticated;
grant update (title, description, status, priority, deadline) on public.tasks to authenticated;
commit;