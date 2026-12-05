begin;

alter table public.projects
  add column description text
  constraint projects_description_length check (char_length(description) <= 500);

grant insert (description), update (description) on public.projects to authenticated;

commit;
