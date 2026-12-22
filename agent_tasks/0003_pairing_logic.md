# Pairing logic

Status: todo

## Goal

Greedy grouping plus swap improvement, with data checks.

## Done when

- Everyone is placed exactly once.
- `women_only` members are only with women.
- Group sizes are 4,4,4,4,3,3 for the fixtures.
- No group spans two or more regions unless unavoidable.
- Missing handicap and lone region are reported as warnings.
- Same input gives the same output.
- Tests cover each point above.

## Notes and progress

- Review 2026-12-22: with groups of 3 or more, the fixtures force at least one two-hop women-only group. Avoiding it needs a twosome. Awaiting a decision.
- "Done when" says "two or more regions"; it should say "two or more hops".
