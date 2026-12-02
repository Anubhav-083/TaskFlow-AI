begin;
create table public.projects (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 name text not null check (char_length(trim(name)) between 1 and 120),
 created_at timestamptz not null default now()
);
create table public.tasks (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.projects(id) on delete cascade,
 title text not null check (char_length(trim(title)) between 1 and 180),
 status text not null default 'Todo' check (status in ('Todo','In Progress','Completed')),
 priority text not null default 'Medium' check (priority in ('Low','Medium','High')),
 deadline date,
 created_at timestamptz not null default now()
);
create index projects_owner on public.projects(owner_id);
create index tasks_project on public.tasks(project_id);
alter table public.projects enable row level security;
alter table public.tasks enable row level security;
revoke all on public.projects, public.tasks from public, anon, authenticated;
grant select, insert on public.projects to authenticated;
grant select, insert, update on public.tasks to authenticated;
create policy own_projects on public.projects to authenticated
 using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy own_tasks on public.tasks to authenticated
 using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())))
 with check (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())));
commit;