# Agent rules

Take-home challenge: generate and display monthly golf foursomes. Full plan in `docs/PLAN.md`.

## Way of working

- Investigate and plan first. Do not write app code until the user says so.
- Every task has a file in `agent_tasks/`, named `0001_short_name.md`, `0002_...`.
- Keep the task file up to date: status, investigation, decisions, progress.
- Append a short entry to `docs/CHAT_LOG.md` after each meaningful step. No commands or command output.
- Git is in use. Commit or push only when the user asks.
- Never add Claude or any AI as author or co-author of commits or PRs: no `Co-Authored-By`, `Claude-Session` or "Generated with" lines.
- Keep it simple. The user has to explain and change this code live.

## Stack

- TypeScript, npm workspaces, no Turborepo.
- `apps/api`: Express, pairing logic, Vitest.
- `apps/web`: React, Vite, Tailwind.
- `packages/shared`: shared types.
- ESLint and Prettier; strict TypeScript. `npm run check` must pass before a task is done.

## Commands

- `npm run dev`: api on port 3001, web on port 5173.
- `npm run check`: lint, format check, typecheck and tests.
- `npm run build`: production build of the web app.

## Verifying

- Say how a change was verified, and what was not checked.
- Stop any servers started for testing.
- Keep TypeScript on 6.0: typescript-eslint does not support 7 yet.

## Pairing rules

Priority on conflict: `women_only` > everyone placed > groups of at least 3 > as few groups as possible > friends > proximity > handicap.
Handicap only breaks ties. A group with members two or more hops apart is flagged with a warning.
