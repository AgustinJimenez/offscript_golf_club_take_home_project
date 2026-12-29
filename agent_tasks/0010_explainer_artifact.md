# Explainer artifact

Status: done

## Goal

An animated page that explains the basics and the pairing algorithm, to help explain the code on the call.

## Decisions

- Plain HTML page, not code in the repo. Kept outside the app on purpose.
- The animation data is not a rewrite of the algorithm. A copy of `pairing.ts` was instrumented to record each step; the result matches the real output for the fixtures.
- Shows the three drafts (4, 5 and 6 women), the build, each swap, the comparison and the final groups.

## Notes and progress

- 2026-12-27: built and checked in a headless browser. Only the dark theme was looked at; the light theme and phone width were not.
