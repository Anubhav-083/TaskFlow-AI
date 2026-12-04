begin;

-- Keep the owner policies from 001 and the editable column grants from 002.
-- Let defaults and the completion trigger supply IDs and timestamps.
revoke insert on public.projects, public.tasks from authenticated;
grant insert (name, owner_id) on public.projects to authenticated;
grant insert (project_id, title, description, status, priority, deadline)
  on public.tasks to authenticated;

commit;
