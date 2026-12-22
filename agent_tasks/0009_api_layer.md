# API layer

Status: done

## Goal

Organize the web app's requests so more endpoints are easy to add.

## Decisions

- `endpoints` in `packages/shared` holds every path; API and web both use it.
- `api/client.ts` fetches and turns failures into errors. One hook per endpoint.
- TanStack Query, with no retries and no refetch on focus, so the page behaves as before.
- One request does not need it: it is there to show how this would grow.

## Notes and progress

- 2026-12-22: done, tests first.
