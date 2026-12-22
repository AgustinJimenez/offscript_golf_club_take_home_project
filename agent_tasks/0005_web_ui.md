# Web UI

Status: done

## Goal

Show the month's groups and warnings.

## Done when

- Warnings appear above the group cards.
- Loading and error states exist.
- Checked in a browser.

## Notes and progress

- 2026-12-22: `App.tsx` (loading, error) and `PairingsView.tsx` (warnings, group cards). Five tests, written first.
- Checked in the browser: desktop, phone width, error state (faked response). Loading state not seen. The user looked; reworded the distance warning in plain words.
- Opus review of API and page: nothing critical or important. Fixed: month format check, missing name check, warning keys. `docs/PLAN.md` status is updated in 0006.
