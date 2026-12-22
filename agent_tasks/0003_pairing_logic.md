# Pairing logic

Status: done

## Goal

Greedy grouping plus swap improvement, with data checks.

## Done when

- Everyone is placed exactly once.
- `women_only` members are only with women.
- Group sizes are 4,4,4,4,3,3 for the fixtures.
- Only one group in the fixtures has members two hops apart, and it is flagged with a warning.
- Missing handicap and lone region are reported as warnings.
- Same input gives the same output.
- Tests cover each point above.

## Notes and progress

- Review 2026-12-22: with groups of 3 or more, the fixtures force at least one two-hop women-only group. Avoiding it needs a twosome. Awaiting a decision.
- Decided: groups of at least 3, one two-hop group allowed and flagged.
- Confirmed by testing every women-only grouping: none with sizes 3 or 4 avoids a two-hop pair; some with a twosome do. No research needed: it is a product choice.

## Design (approved 2026-12-22)

**Approaches**

- Greedy, then swaps (chosen): easy to explain and change, same result every run, may miss the best arrangement.
- Random search: finds better arrangements, harder to explain.
- Exact search: guaranteed best, too complex for this.

**Function:** `pair(members, regions)` returns `{ groups, warnings }`. Pure, no file or network access.

**Group sizes:** as few groups as possible with at most 4 each, sizes differing by at most one (22 gives 4,4,4,4,3,3).

**Building**

1. Place `women_only` members first, in all-women groups. Several numbers of women are tried, up to one extra group's worth.
2. Build the other groups: start with the most isolated member left, add the nearest until full.
3. Swap two members, or move one from a 4 to a 3, while the score improves. Never break `women_only`.

**Score** (lower is better), per pair in a group: same region 0, one hop 1, two hops 10, further 100.
Ties: smaller handicap spread, ignoring missing values; then member id.

**Warnings:** group with members two or more hops apart; missing handicap; only one member in a region;
group under 3, if there are too few women (`women_only` still holds).

**Errors:** bad member values, ids, regions or neighbor links stop with a clear message.

## Result

- `apps/api/src/pairing.ts`, with tests in `pairing.test.ts`. `npm run check` passes.
- Fixtures: sizes 4,4,4,4,3,3; the four `women_only` members form one group; one two-hop pair (Sarah and Megan).
- The fixture result is optimal under the score, confirmed by the reviews. Other data is not always optimal.

## Opus review (2026-12-22)

Fixture result confirmed as the best under the scoring. Findings:

1. Avoidable groups of 1 or 2: the number of women placed in women-only groups is fixed too early.
2. Often not optimal on other data, mostly for the same reason.
3. Tests still pass with the swap step removed.
4. Slow for large clubs (500 members: about 4 minutes).
5. Bad gender, preference or handicap values are accepted silently.
6. Docs say proximity beats foursomes; the code always uses the fewest groups.
7. One-way neighbor links make distance depend on member order.
8. `docs/PLAN.md` is stale in two places.

Fixes, tests written first:

- 1 and 2: several numbers of women in women-only groups are tried, up to one extra group's worth. No avoidable small group in any mix of 1 to 24 members.
- 3: added tests for the exact fixture groups, distance weights and input order.
- 4: pairs already checked are skipped. 400 members about 5 to 15 s; 500 can take over a minute.
- 5 and 7: bad values and neighbor links are rejected.
- 6 and 8: priority reworded, plan updated.

Not checked: how often other data gets a result that is not the best. Two starting-order changes still pass the tests; the swap step makes up for them.

## Opus review, round 2 (2026-12-22)

No high findings; fixture result confirmed optimal. Findings:

- Medium: the women-count cap can miss closer groups on other data; docs overstate it.
- Medium: large-club times are optimistic (500 members can take over a minute).
- Low: group-count rule untested, some bad input gives unclear errors, stale text.

Done: wording corrected (limit and speed kept as they are), test added for the group-count rule,
clearer errors for bad ids and regions.

Not done, on purpose: a second starting draft would get more test data optimal (41 to 50 of 60
shuffled months) but is slower and more to explain.
