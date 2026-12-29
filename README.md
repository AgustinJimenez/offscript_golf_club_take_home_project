# Offscript Golf Club: monthly foursomes

Generates this month's golf groups from `fixtures/` and shows them on a web page, with warnings for anything an organizer should check.

Challenge: https://gist.github.com/jbuck94/939e51865d1c5af721600202ce772bdb

## Run it

Needs Node 22.18 or later, and a drive that supports folder links (npm workspaces fail on exFAT).

```sh
npm ci
npm run dev
```

Open http://localhost:5173. The API runs on port 3001 (`GET /api/pairings`).

```sh
npm run check   # lint, format check, typecheck and tests
npm run build   # production build of the web page
```

There is no production setup: the API does not serve the built page.

## Using it

Open the page to see this month's groups. Each card lists the players, where they live and their handicap. "Women only" marks a group with someone who asked to play only with women.

Check the yellow **Warnings** box first. It points out what an organizer may want to fix by hand, such as players who live far apart or a missing handicap.

To change who is playing, edit `fixtures/members.json` and reload the page. If something in the file is wrong, the page says what.

## Tests

`npm run check` runs them all. They cover:

- **Pairing:** the rules, this month's data, bad input and a 400-member club.
- **API:** the results and the error codes, using a real server.
- **Page:** the warnings, group cards and error texts.

There are no browser end-to-end tests.

## Where things are

| Path                           | Contents                                |
| ------------------------------ | --------------------------------------- |
| `apps/api/src/pairing.ts`      | Pairing logic and data checks           |
| `apps/api/src/loadPairings.ts` | Reads the data files (on every request) |
| `apps/web/src/api/`            | Requests, one hook per endpoint         |
| `apps/web/src/components/`     | The page, in atomic design levels       |
| `apps/web/src/i18n/en.ts`      | All the wording (react-i18next)         |
| `packages/shared`              | Types used by both                      |

Stack: TypeScript, Express, React, Vite, Tailwind, react-i18next, TanStack Query, Vitest, npm workspaces.

The API returns warnings and errors as codes with values, and the page writes the sentences. It is English only for now.

## Approach

When rules conflict, the higher one wins:

1. `women_only` members are only grouped with women.
2. Everyone gets placed.
3. Groups have at least 3 players.
4. As few groups as possible.
5. Friends who signed up together play in the same group (one pair, hardcoded for now).
6. Players live near each other (hops between neighboring regions).
7. Similar handicaps, only to break ties.

The code builds a first set of groups greedily, women-only groups first and starting with the most isolated players, then swaps and moves players while the result gets better. Women who are happy with any group can join a women-only group if that gives a better result. The same data always gives the same groups.

For this month that is four foursomes and two threesomes. The four `women_only` members live in three regions, and with only six women, no split into groups of 3 or 4 keeps them all close. So one group has two players who do not live in neighboring regions. A twosome would avoid it, but the task asks for foursomes where possible, so the group stays and is flagged.

## Messy data

- **A missing handicap** (Jake) is not treated as 0. It is left out when comparing handicaps, and flagged.
- **A lone member in a region** (Dave, Worcester) is grouped with people elsewhere, and flagged.
- **22 members do not divide by 4**, so two groups are threesomes.
- **`women_only` members spread over three regions** lead to the one distant pair above.

## Tradeoffs

- Greedy plus swaps is easy to explain, but does not always find the best arrangement on other data. It does for this month.
- Large clubs get slow: roughly 5 to 20 seconds for 400 members, and 500 from about 20 seconds to over a minute, depending on the data.
- Only some numbers of women are tried in women-only groups. Trying more could give shorter drives on other data.
- Handicap is only a tiebreaker: the task has no rule for it.
- Friends are moved one at a time, so once together they do not change group as a pair. Other pairs, or a month with fewer players, can give longer drives than necessary.
- A man and a woman who are friends can end up apart although a valid arrangement exists, because joining them takes two swaps.
- Not handled, because the data does not have it: availability, age and who played with whom last month.

## What the AI got wrong

I built this with Claude Code.

- It started writing code before we had discussed the task and the approach.
- It added AI credit lines to the first commit, which I did not want. The commit was rewritten.
- Its first pairing code made avoidable groups of 1 or 2 on some data, and its tests still passed with the swap step removed. A separate AI review found both.
- It described the code and its speed as better than they were. A second review caught that.

## Chat history

`docs/chat_history/` has the sessions, edited before sharing: my typos fixed, private data masked and some parts removed. They are the conversation only, without commands or their output. The review agents ran separately and their logs are not included, and the last session stops before the final commit. `docs/CHAT_LOG.md` is a short summary, and `agent_tasks/` has the notes for each step.

## Original brief

Copied from the [gist](https://gist.github.com/jbuck94/939e51865d1c5af721600202ce772bdb), unchanged.

> # Offscript pairings take-home
>
> Thanks for taking the time to do this. It should take about 1 to 2 hours.
>
> ## Background
>
> Offscript Golf Club is a golf community for players around Boston. Each month, members who sign up get put into a foursome with other members and go play a round together.
>
> ## The task
>
> Build a full-stack TypeScript app that generates and displays this month's foursomes from the data in `fixtures/`. How you structure it is up to you.
>
> ### Pairing rules
>
> 1. Groups are foursomes where possible.
> 2. Members should be grouped with people near them (`fixtures/regions.json`).
> 3. Members with `groupPreference: "women_only"` should only be grouped with other women.
> 4. Everyone gets placed.
>
> The data has a few messy cases on purpose. Spotting them and deciding how to handle them is part of the exercise.
>
> ## Using AI
>
> Please use whatever AI tools you normally use. We care that you understand what it built and can explain and change it.
>
> ## What to send back
>
> 1. A link to a GitHub repo with your code.
> 2. A short README covering how to run it, your approach, the tradeoffs you made, and anything the AI got wrong.
> 3. Your AI chat history from building it.
>
> Please stop at around 2 hours and note anything unfinished.
>
> ## The follow-up
>
> If we move forward, we'll set up a 30 minute call where you demo the app, walk us through the code, and talk through a small change we'll ask for on the spot.
