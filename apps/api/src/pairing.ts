import type { ErrorCode, Group, Member, Pairings, Region, Warning } from "@offscript/shared";
import { DataError } from "./dataError";

const MAX_SIZE = 4;
const MIN_SIZE = 3;
/** Penalty per pair of members, indexed by the hops between their regions. */
const HOP_PENALTY = [0, 1, 10, 100];
/** Members who signed up together, by id. Hardcoded until sign-up stores them. */
const FRIENDS = [["m_001", "m_016"]];

type Hops = (a: Member, b: Member) => number;

export function pair(members: Member[], regions: Region[]): Pairings {
  validate(members, regions);
  const hops = hopCounter(regions);
  const sorted = [...members].sort(byId);
  const drafts = womenCounts(sorted).map((count) => improve(build(sorted, count, hops), hops));
  const best = drafts.reduce((a, b) => (compare(rank(b, hops), rank(a, hops)) < 0 ? b : a));
  const groups = best.map((group) => group.sort(byId)).sort((a, b) => byId(a[0]!, b[0]!));

  return {
    groups: groups.map((group): Group => ({ members: group })),
    warnings: warnings(groups, sorted, regions, hops),
  };
}

const byId = (a: Member, b: Member) => a.id.localeCompare(b.id);

/** The data is read from JSON, so the types are not guaranteed: check the values too. */
function validate(members: Member[], regions: Region[]) {
  // Checked first: the loops below read fields, which fails on `null`.
  const requireObjects = (entries: unknown[], code: ErrorCode) => {
    entries.forEach((entry, index) => {
      if (typeof entry !== "object" || entry === null) {
        throw new DataError(code, { position: String(index + 1) });
      }
    });
  };
  requireObjects(regions, "bad_region");
  requireObjects(members, "bad_member");

  const links = new Map<string, string[]>();
  for (const { id, neighbors } of regions) {
    if (links.has(id)) throw new DataError("duplicate_region", { region: String(id) });
    if (!Array.isArray(neighbors)) throw new DataError("no_neighbors", { region: String(id) });
    links.set(id, neighbors);
  }
  for (const region of regions) {
    for (const next of region.neighbors) {
      if (!links.get(next)?.includes(region.id)) {
        throw new DataError("bad_neighbor", { region: String(region.id), neighbor: String(next) });
      }
    }
  }

  const seen = new Set<string>();
  for (const { id, name, region, gender, groupPreference, handicap } of members) {
    const fail = (code: ErrorCode, value?: unknown) => {
      throw new DataError(code, { id: String(id), value: String(value) });
    };
    if (typeof id !== "string" || id === "") fail("bad_id");
    if (seen.has(id)) fail("duplicate_id");
    seen.add(id);
    if (typeof name !== "string" || name === "") fail("bad_name");
    if (!links.has(region)) fail("unknown_region", region);
    if (!["male", "female"].includes(gender)) fail("unknown_gender", gender);
    if (!["any", "women_only"].includes(groupPreference)) {
      fail("unknown_preference", groupPreference);
    }
    if (handicap !== null && !Number.isFinite(handicap)) fail("bad_handicap");
    if (groupPreference === "women_only" && gender !== "female") fail("women_only_gender");
  }
}

/** Shortest number of hops between two members' regions, following `neighbors`. */
function hopCounter(regions: Region[]): Hops {
  const neighbors = new Map(regions.map((r) => [r.id, r.neighbors]));
  const distances = new Map(
    regions.map((start) => {
      const found = new Map([[start.id, 0]]);
      // A Map also visits entries added while looping, so this is a breadth-first search.
      for (const [id, distance] of found) {
        for (const next of neighbors.get(id) ?? []) {
          if (!found.has(next)) found.set(next, distance + 1);
        }
      }
      return [start.id, found];
    }),
  );
  return (a, b) => distances.get(a.region)?.get(b.region) ?? Infinity;
}

const penalty = (a: Member, b: Member, hops: Hops) =>
  HOP_PENALTY[Math.min(hops(a, b), HOP_PENALTY.length - 1)]!;

const distanceTo = (member: Member, others: Member[], hops: Hops) =>
  others.reduce((total, other) => total + penalty(member, other, hops), 0);

/** Splits `total` into `count` sizes that differ by at most one. */
const split = (total: number, count: number) =>
  Array.from({ length: count }, (_, i) => Math.floor(total / count) + (i < total % count ? 1 : 0));

const isWomenOnly = (m: Member) => m.groupPreference === "women_only";

/**
 * How many women could go into women-only groups. Which number is best depends on who is left
 * over, so several are tried: from just the women_only members up to one extra group's worth.
 * Trying every woman would be simpler but far slower for a large club.
 */
function womenCounts(members: Member[]): number[] {
  const women = members.filter((m) => m.gender === "female").length;
  const womenOnly = members.filter(isWomenOnly).length;
  if (womenOnly === 0) return [0];
  const most = Math.min(women, (Math.ceil(womenOnly / MAX_SIZE) + 1) * MAX_SIZE);
  return Array.from({ length: most - womenOnly + 1 }, (_, i) => womenOnly + i);
}

/** First draft of the groups: `womenCount` women in all-women groups, then everyone else. */
function build(members: Member[], womenCount: number, hops: Hops): Member[][] {
  const women = members.filter((m) => m.gender === "female");
  const womenSizes = split(womenCount, Math.ceil(womenCount / MAX_SIZE));
  const first = fill(womenSizes, women.filter(isWomenOnly), women, hops);

  const placed = new Set(first.flat());
  const rest = members.filter((m) => !placed.has(m));
  const restSizes = split(rest.length, Math.ceil(rest.length / MAX_SIZE));
  return [...first, ...fill(restSizes, rest, rest, hops)];
}

/**
 * Starts each group with the most isolated member of `seeds` still unplaced, then adds the
 * nearest one until the group is full. `pool` is who may join once `seeds` run out.
 */
function fill(sizes: number[], seeds: Member[], pool: Member[], hops: Hops): Member[][] {
  const free = new Set(pool);
  return sizes.map((size) => {
    const group: Member[] = [];
    while (group.length < size) {
      const waiting = seeds.filter((m) => free.has(m));
      const candidates = waiting.length > 0 ? waiting : [...free];
      // Candidates are in id order and the sort is stable, so ties go to the lower id.
      const next =
        group.length === 0
          ? candidates.sort(
              (a, b) => distanceTo(b, [...free], hops) - distanceTo(a, [...free], hops),
            )[0]!
          : candidates.sort((a, b) => distanceTo(a, group, hops) - distanceTo(b, group, hops))[0]!;
      group.push(next);
      free.delete(next);
    }
    return group;
  });
}

/** [distance penalty, handicap spread]. Lower is better; spread only breaks ties. */
function score(group: Member[], hops: Hops): [number, number] {
  const distance = group.reduce(
    (total, m, i) => total + distanceTo(m, group.slice(i + 1), hops),
    0,
  );
  // Tenths, so that float rounding cannot make two equal spreads look different.
  const known = group.flatMap((m) => (m.handicap === null ? [] : [Math.round(m.handicap * 10)]));
  const spread = known.length > 1 ? Math.max(...known) - Math.min(...known) : 0;
  return [distance, spread];
}

const allowed = (group: Member[]) =>
  !group.some(isWomenOnly) || group.every((m) => m.gender === "female");

/** Friend pairs with only one of the two in this group. */
const splitFriends = (group: Member[]) =>
  FRIENDS.filter((friends) => group.filter((m) => friends.includes(m.id)).length === 1).length;

/** Compares lists of numbers, first difference wins. Negative means `a` is better. */
function compare(a: number[], b: number[]) {
  const i = a.findIndex((value, index) => value !== b[index]);
  return i === -1 ? 0 : a[i]! - b[i]!;
}

/** [split friends, distance penalty, handicap spread] added up over the groups. */
function totals(groups: Member[][], hops: Hops): number[] {
  const scores = groups.map((group) => score(group, hops));
  return [
    groups.reduce((sum, group) => sum + splitFriends(group), 0),
    scores.reduce((sum, [distance]) => sum + distance, 0),
    scores.reduce((sum, [, spread]) => sum + spread, 0),
  ];
}

/** A whole arrangement: missing players in small groups, then group count, then the score. */
function rank(groups: Member[][], hops: Hops): number[] {
  const missing = groups.reduce((sum, g) => sum + Math.max(0, MIN_SIZE - g.length), 0);
  return [missing, groups.length, ...totals(groups, hops)];
}

/**
 * Every way to change two groups: swap one member each, or move one from the larger to the
 * smaller. A move is only offered when it just trades the two sizes (4+3 becomes 3+4).
 */
function* changes(a: Member[], b: Member[]): Generator<[Member[], Member[]]> {
  for (const x of a) {
    const withoutX = a.filter((m) => m !== x);
    if (a.length === b.length + 1) yield [withoutX, [...b, x]];
    for (const y of b)
      yield [
        [...withoutX, y],
        [...b.filter((m) => m !== y), x],
      ];
  }
}

/** Applies changes that lower the score until none is left. */
function improve(groups: Member[][], hops: Hops): Member[][] {
  const current = [...groups];
  // Pairs with nothing to gain. A changed group is a new array, so it gets checked again.
  const settled = new WeakMap<Member[], WeakSet<Member[]>>();

  const improveOnce = () => {
    for (const [i, first] of current.entries()) {
      const done = settled.get(first) ?? new WeakSet<Member[]>();
      settled.set(first, done);
      for (const [j, second] of current.entries()) {
        if (i === j || done.has(second)) continue;
        const before = totals([first, second], hops);
        for (const [a, b] of changes(first, second)) {
          if (!allowed(a) || !allowed(b)) continue;
          if (compare(totals([a, b], hops), before) < 0) {
            current[i] = a;
            current[j] = b;
            return true;
          }
        }
        done.add(second);
      }
    }
    return false;
  };

  while (improveOnce());
  return current;
}

function warnings(groups: Member[][], members: Member[], regions: Region[], hops: Hops): Warning[] {
  const regionName = (id: string) => regions.find((r) => r.id === id)?.name ?? id;
  const found: Warning[] = [];

  groups.forEach((group, index) => {
    const number = index + 1;
    const distant = group
      .flatMap((a, i) => group.slice(i + 1).map((b) => [a, b] as const))
      .filter(([a, b]) => hops(a, b) >= 2);
    if (distant.length > 0) {
      found.push({
        type: "distant_group",
        group: number,
        pairs: distant.map(([a, b]) => ({
          first: a.name,
          firstRegion: regionName(a.region),
          second: b.name,
          secondRegion: regionName(b.region),
        })),
        memberIds: [...new Set(distant.flat().map((m) => m.id))],
      });
    }
    if (group.length < MIN_SIZE) {
      found.push({
        type: "small_group",
        group: number,
        count: group.length,
        memberIds: group.map((m) => m.id),
      });
    }
  });

  for (const member of members) {
    if (member.handicap === null) {
      found.push({ type: "missing_handicap", name: member.name, memberIds: [member.id] });
    }
    if (members.filter((m) => m.region === member.region).length === 1) {
      found.push({
        type: "lone_region",
        name: member.name,
        region: regionName(member.region),
        memberIds: [member.id],
      });
    }
  }
  return found;
}
