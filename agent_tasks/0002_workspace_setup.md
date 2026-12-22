# Workspace setup

Status: done

## Goal

Empty npm workspaces project for api, web and shared.

## Done when

- One install and one dev command at the root.
- Typecheck passes and the web page can reach the api.
- ESLint and Prettier are set up with recommended rules, and TypeScript is strict.
- `npm run check` at the root runs lint, format check, typecheck and tests.

## Notes and progress

- ESLint + Prettier chosen over Biome: the more common, more complete setup.
- Before installing, check which TypeScript version typescript-eslint supports; the latest may be too new.
- Config and placeholder files written; TypeScript pinned to 6.0.
- Drive E: is exFAT and cannot hold workspace links, so the project moved to C:.
- Verified: `npm run check` and `npm run build` pass; `npm run dev` starts both, and `/api/health` answers through the web proxy. The page was not checked visually (part of 0005).
- No tests yet; they arrive with 0003.
- 2026-12-22: page checked in a browser (API: ok); build passes. Only console error is a missing favicon.
