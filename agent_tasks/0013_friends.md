# 0013 Friends play in the same group

Status: done. Single swaps, as approved.

## Request

"Members can now sign up with a friend, and friends should play in the same group.
Skip the database, UI and data files. Hardcode the pair. Use any tools you like,
including AI, and talk me through it."

```ts
const FRIENDS = [["m_001", "m_016"]]; // Mike Sullivan (Boston), Brian Costa (Metro West)
```

## Investigation

- All the work is in `apps/api/src/pairing.ts`. No shared types or web changes.
- Boston and Metro West are neighbors, so this pair causes no distance warning.
- Today Mike is in an all-Boston group and Brian in a Metro West group.
- `improve` only swaps or moves **one** member at a time, so once friends are
  together they cannot move to another group as a pair.
- `womenOnly` can make a pair impossible: a `women_only` member and a man
  (64 of the 231 possible pairs).
- The test that lists the exact fixture groups will need new expected groups.

## Approaches

1. **Friends as part of the score** (recommended). Count, per group, the pairs
   with only one friend in it, and compare that before distance. The existing
   swaps then bring friends together. A few lines.
2. **Treat the pair as one unit.** Changes `build`, `fill`, group sizes and
   `changes`. Much more code to explain live.
3. **Fix up afterwards** with one swap on the finished groups. Small, but the
   other groups do not adjust around it, and it needs its own `women_only` check.

## Spike results (throwaway copy, not in the repo)

Approach 1, compared with an exact solver for the best possible distance penalty.

| Case | Result |
|---|---|
| Today, no friends | 16, the best possible |
| Mike and Brian | together, 19, the best possible; sizes 4,4,4,4,3,3 |
| All 231 pairs | the only split pairs are the 64 impossible ones |

The 167 possible pairs against the best result:

| Variant | Not the best | Worst gap |
|---|---|---|
| Single swaps only | 31 | 14 |
| Plus moving the friends together (two for two) | 28 | 3 |
| Plus any two-for-two swap | 30 | 3, but today's result gets worse (19) |

Example of the weakness with single swaps: Mike and Danny, both in Boston, get 23
where 16 is possible.

## Decisions (approved)

- Priority: `women_only` > everyone placed > groups of at least 3 > as few groups
  as possible > **friends** > proximity > handicap.
- If friendship is impossible, `women_only` wins. No new warning, since the UI is
  out of scope and the hardcoded pair cannot hit this.
- Start with single swaps. Mention the two-for-two swap as the next step.
- Out of scope: chains of friends (A with B, B with C).

## Plan

1. Tests first: the pair shares a group; `women_only` still wins.
2. Add `FRIENDS`, count split pairs in `totals`, keep the rest as is.
3. Update the exact-groups test, run `npm run check`, look at the page.

## Progress

- 2026-12-29: investigation and spike done.
- 2026-12-29: two tests written first (the pair test failed, the `women_only` guard
  passed). Added `FRIENDS`, `splitFriends` and one line in `totals`.
- Updated two expectations: the exact groups, and the distant group's number (2 to 3).
- Verified: `npm run check` (73 tests), build, and the page reloaded in Chrome.
- Two Opus reviews: no older rule broken. Fixed: docs with the old priority, no test
  that friends rank below group count, a variable named like `pair()`.
- Not updated: the demo video (old groups).

## Known limits (from the review, not fixed)

- With fewer players the weakness also affects Mike and Brian: in 600 random months of
  8 to 13 players the distance was not the best in 62 (9 before the friends rule).
  Worst case 168 against 77.
- A man and a woman who are friends can stay apart although a valid arrangement
  exists, because joining them takes two swaps and the first gains nothing
  (10 of 553 such pairs on smaller rosters, none on the full one).
