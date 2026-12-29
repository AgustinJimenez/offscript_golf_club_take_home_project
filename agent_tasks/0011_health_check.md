# Health check

Status: done

## Goal

Check the project as it stands. No app code changes, apart from the fix asked for afterwards.

## Results

- `npm run check` (66 tests) and `npm run build` pass.
- Running app: API answers through the web proxy; page looks right at 1200 and 500 px wide.
- 3000 random data sets: nobody lost or repeated, `women_only` held, no group over 4, no avoidable small or extra group, same groups with input reversed.

## Findings

- A `null` entry in `members` or `regions` shows a raw JavaScript message instead of a data error. **Fixed:** new `bad_region` and `bad_member` errors, tests first; `npm run check` (71 tests) and build pass.
- README does not say how long the work took or whether anything is unfinished (the brief asks to stop at about 2 hours).
- README, chat log and task 0010 have uncommitted changes.

## Not checked

Phone widths under 500 px, dark mode, speed with large clubs, whether the fixture result is optimal (relied on the earlier reviews), dependency audit.
