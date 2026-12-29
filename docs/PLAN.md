# Offscript pairings: plan

Status: **delivered**. App done; see `README.md`.

Source: https://gist.github.com/jbuck94/939e51865d1c5af721600202ce772bdb

## 1. The task

A full-stack TypeScript app that generates and displays this month's foursomes from `fixtures/`.

Pairing rules:

1. Groups are foursomes where possible.
2. Members are grouped with people near them (`regions.json`).
3. `women_only` members are only grouped with other women.
4. Everyone gets placed.

Deliverables:

- GitHub repo
- Short README: how to run, approach, tradeoffs, what the AI got wrong
- AI chat history

Time box: about 2 hours. Note anything unfinished.
Follow-up: 30 minute call with a demo, code walkthrough and a small live change.

## 2. The data

Month `2027-04`, 22 members.

| Region | Members | Neighbors |
|---|---|---|
| Boston | 6 | North Shore, South Shore, Metro West |
| North Shore | 5 | Boston |
| South Shore | 5 | Boston |
| Metro West | 5 | Boston, Worcester |
| Worcester | 1 | Metro West |

- Gender: 16 male, 6 female.
- `women_only`: 4 (Priya Shah and Lauren Brody in Boston, Sarah Kelleher in North Shore, Megan Donovan in South Shore).
- Women with `any`: 2 (Nicole Fitzgerald in South Shore, Jess Moreno in Metro West).

## 3. Messy cases found so far

| Case | Why it matters |
|---|---|
| Jake Lombardi has `handicap: null` | No rule uses handicap, but the app must not break or treat it as 0 |
| Dave Pelletier is alone in Worcester | Has to be grouped outside their region |
| 22 is not divisible by 4 | Some groups can't be foursomes |
| `women_only` members span 3 regions | North Shore and South Shore are two hops apart |

## 4. Open questions

- [x] Group sizes for 22: 4,4,4,4,3,3, or something else?
- [x] What does "near" mean: same region, then neighbors? Is two hops ever acceptable?
- [x] When rules conflict, which wins? First proposal: women_only > everyone placed > proximity > foursomes (reworded in section 5).
- [x] Should handicap affect grouping at all?
- [x] Should women with `any` be preferred for filling the women-only group?
- [x] How are data problems shown to the organizer?
- [x] Algorithm.

## Research: how the real club pairs (checked 2026-12-22)

From https://offscriptgolfclub.com/faq and the league pages. This is background, not part of the task's rules.

- Monthly pairing is opt-in. The FAQ says they match on "availability, location preferences, age, playing preferences, and skill levels".
- Members can be paired solo or with one friend, then get a group thread to arrange the round.
- One pairing answer on the FAQ mentions "the 3 players you are matched with", so foursomes.
- Lady Links is a women's league. Social Circuit is mixed, and one FAQ answer requires at least one guy and one girl per group.
- Nothing found on odd numbers or avoiding repeat pairings.

Rechecked for group size (league and membership pages): nothing on odd numbers, threesomes or distance limits. Classic Tour only says a round needs one other member, so two players is a valid round there.

What it suggests (our inference):

- Skill level matters to the club, so handicap as a tiebreaker is reasonable.
- Availability, age and friend requests are not in the fixtures: out of scope, worth listing in the README. (Friends were added later, see task 0013.)
- The task has no leagues or mixed-group requirement, so follow the task's rules, not the club's.

## 5. Decisions

**Rule priority** when rules conflict: `women_only` > everyone placed > groups of at least 3 > as few groups as possible > friends (added in task 0013) > proximity > handicap. So with three members in each of four regions, the result is three mixed foursomes, not four local threesomes.

**Algorithm:** score each arrangement with penalties; build groups greedily, then swap members while the score improves. Replaces the draft's random search.

- Group sizes for 22: 4,4,4,4,3,3.
- Groups have at least 3 members, and this outranks proximity. With the fixtures that forces one group with members two hops apart (North Shore and South Shore women); it is flagged with a warning. A twosome would avoid it, but the task asks for foursomes where possible.
- Women with `any` can join a women-only group: several numbers are tried, up to one extra group's worth, and the best result kept.
- Data problems are shown to the organizer as warnings above the groups.

**Stack** (one repo, npm workspaces):

| Folder | Contents |
|---|---|
| `apps/api` | Express, TypeScript, pairing logic, Vitest tests |
| `apps/web` | React, Vite, Tailwind |
| `packages/shared` | Types used by both |

Left out: Turborepo and Next.js, so that backend and frontend stay separate. TanStack Query was first left out too; it was added later to show how data fetching would grow.

## 6. Current state of the folder

- npm workspaces set up (`apps/api`, `apps/web`, `packages/shared`) with ESLint, Prettier and strict TypeScript.
- Pairing logic, API and web page are done, with tests.
- Git repo on GitHub, branch `main`.

Tasks and progress are tracked in `agent_tasks/`.

## 7. Notes for the README

- AI got wrong: started writing code before the task and approach had been discussed.
- AI got wrong: added AI credit lines to the first commit, which I did not want. The commit was rewritten.

For the README, tradeoffs:

- Greedy plus swaps does not always find the best arrangement on other data; it does for this month.
- Large clubs get slow: about 5 to 20 s for 400 members, and 500 can take over a minute.
- On other data, trying more women in women-only groups can give shorter drives; the limit keeps it fast.

For the README, what the AI got wrong:

- The first pairing code made avoidable groups of 1 or 2 on some data, and its tests passed with the swap step removed. An independent review found both.
