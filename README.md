# Taskly AI

[![CI](https://github.com/Anubhav-083/TaskFlow-AI/actions/workflows/ci.yml/badge.svg)](https://github.com/Anubhav-083/TaskFlow-AI/actions/workflows/ci.yml)

A personal project and task workspace built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase. The public landing page illustrates the task workflow. Each authenticated dashboard reads the current user's projects and tasks from PostgreSQL.

## Local setup

Use Node.js 22.19 or newer and npm. From the workspace root in PowerShell, run:

```powershell
npm ci
Copy-Item .env.example .env.local
```

1. Create or select a Supabase project. Copy its project URL and **publishable key** into the corresponding variables in `.env.local`. Keep secret or service-role keys out of these public variables.
2. In the Supabase SQL Editor, run [001_workspace.sql](supabase/migrations/001_workspace.sql) once against a fresh project. It creates the tables, constraints, indexes, grants, and owner-scoped row-level security policies in one transaction. Then run [002_workspace_crud.sql](supabase/migrations/002_workspace_crud.sql). Existing installations that already applied 001 only need 002. It adds task descriptions and grants owner-scoped rename and delete access.
3. In Authentication, enable email/password signups. Enable **Confirm email**. Set the Supabase Site URL and `NEXT_PUBLIC_SITE_URL` in .env.local to the actual app origin, including the development port (for example, `http://localhost:3000`). Add that origin followed by `/auth/confirm` to the allowed redirect URLs.
4. With email confirmation enabled, set the **Confirm signup** email template's confirmation link to `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}`. Signup saves the required name in Supabase Auth user metadata and displays a verification popup. Opening the link establishes a session in that browser and opens the dashboard. Existing users can add or edit their name from the account menu. With confirmation disabled, signup opens the dashboard immediately.
5. Start the app:

```powershell
npm run dev
```

Open [localhost:3000](http://localhost:3000). Restart the server after changing environment variables.

## Pages and behavior

- `/` presents the product and the task workflow.
- `/preview` shows the empty dashboard layout.
- `/signup` and `/login` use Supabase email/password authentication.
- `/dashboard` requires a verified user. Open **Projects** to create a project, then choose **New task** to set its title, status, priority, and optional deadline. Select a task name to edit its description or other fields, mark it Completed, or delete it. Use Manage beside a project to rename or delete it. Deleting a project also deletes its tasks after confirmation. Overview shows total projects, active tasks (Todo and In Progress), completed tasks, overdue and due-today tasks (or the next upcoming task), and per-project completion with the next outstanding deadline. The Tasks view supports search and combined status, priority, and project filters.
- **Log out** ends the current session. Each dashboard mutation checks authentication, and PostgreSQL enforces ownership through row-level security.
- Without Supabase settings the landing page renders, auth forms explain the missing configuration, and the dashboard redirects to login.

## Verification

Run the same lint, typecheck, production build, and unit checks as CI:

```powershell
npm run ci
```

To run browser tests against that build, set `E2E_EMAIL` and `E2E_PASSWORD` for a dedicated, confirmed test user in the ignored `.env.local`. Configure its Supabase URL and publishable key and apply the workspace migrations to the test database. The authenticated test creates a uniquely named project and removes it and its task after the assertions. The 390px mobile preview test can also run locally without an account.

```powershell
npx playwright install --only-shell chromium
npm run test:e2e
```

Playwright starts the production server on port 3210. In GitHub **Settings > Secrets and variables > Actions**, add repository secrets `E2E_EMAIL`, `E2E_PASSWORD`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. CI reports a skip when test credentials are unavailable, including on fork pull requests.

With a configured project, sign up, confirm your email, create a project and task, change its status, and refresh to check persistence and summary counts. Log out and revisit the dashboard to check the login redirect. Sign in as another user to verify the new account begins with an empty workspace.

The repository contains application code and a migration. Provisioning Supabase, applying the migration, and supplying real credentials are separate setup steps.
### Weekly completion chart

Run [003_task_completion_time.sql](supabase/migrations/003_task_completion_time.sql) after migration 002 to record completion times. The chart counts currently completed tasks by their last completion date. Earlier completions have no known timestamp and are excluded. Reopening a task clears its completion date. Quick add and Plan a project use the server-side AI_API_KEY and AI_MODEL settings and share the quota from migration 005_ai_usage.sql. Review suggestions before saving.
