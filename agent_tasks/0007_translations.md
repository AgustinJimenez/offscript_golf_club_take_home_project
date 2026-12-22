# Translations

Status: done

## Goal

No hardcoded user-facing text: a translation library, with English only for now.

## Decisions

- react-i18next in the web app. All wording is in `apps/web/src/i18n/en.ts`.
- The API sends codes and values, not sentences, for warnings and errors.
- `en.ts`, not JSON, so the typecheck catches an error code without text.
- Server console logs are not translated.

## Notes and progress

- 2026-12-22: done, tests first. API sends codes, page words them. Checked in the browser: groups, warnings, one data error (faked response).
- 2026-12-22: Opus review. Fixed: placeholder for a region without an id, values not asserted in tests, warning texts not type-checked, "TypeError:" prefix, README wording. Left: no test for `App.tsx`, title also in `index.html`.
