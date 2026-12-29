import type { Member, Pairings, Region, Warning } from "@offscript/shared";
import { describe, expect, it } from "vitest";
import memberData from "../../../fixtures/members.json";
import regionData from "../../../fixtures/regions.json";
import { pair } from "./pairing";

const members = memberData.members as Member[];
const regions: Region[] = regionData.regions;

const member = (id: string, extra: Partial<Member> = {}): Member => ({
  id,
  name: id,
  region: "boston",
  handicap: 10,
  gender: "male",
  groupPreference: "any",
  ...extra,
});

const ids = (result: Pairings) => result.groups.flatMap((g) => g.members.map((m) => m.id)).sort();
const sizes = (result: Pairings) => result.groups.map((g) => g.members.length).sort();
const ofType = (result: Pairings, type: Warning["type"]) =>
  result.warnings.filter((w) => w.type === type);
const womenOnlyRespected = (result: Pairings) =>
  result.groups
    .filter((g) => g.members.some((m) => m.groupPreference === "women_only"))
    .every((g) => g.members.every((m) => m.gender === "female"));

/** What `pair` throws, so that a test can check its code and values. */
const failure = (run: () => unknown) => {
  try {
    run();
  } catch (error) {
    return error;
  }
  return undefined;
};

/** Fixture regions only reach two hops between these pairs (and three from Worcester). */
const oneHop = (a: string, b: string) =>
  a === b || regions.some((r) => r.id === a && r.neighbors.includes(b));
const isDistant = (group: Member[]) =>
  group.some((a) => group.some((b) => !oneHop(a.region, b.region)));

describe("pair with the fixtures", () => {
  const result = pair(members, regions);

  it("places everyone exactly once", () => {
    expect(ids(result)).toEqual(members.map((m) => m.id).sort());
  });

  it("keeps women_only members with women", () => {
    expect(womenOnlyRespected(result)).toBe(true);
    expect(result.groups.length).toBeGreaterThan(0);
  });

  it("makes groups of 4,4,4,4,3,3", () => {
    expect(sizes(result)).toEqual([3, 3, 4, 4, 4, 4]);
  });

  it("has one group with members two hops apart, and no more than two", () => {
    const distant = result.groups.filter((g) => isDistant(g.members));
    expect(distant).toHaveLength(1);
    const found = distant[0]?.members.map((m) => m.region) ?? [];
    expect(found).toContain("north_shore");
    expect(found).toContain("south_shore");
    expect(found).not.toContain("worcester");
  });

  it("warns about the distant group", () => {
    expect(ofType(result, "distant_group")).toEqual([
      {
        type: "distant_group",
        group: 3,
        pairs: [
          {
            first: "Sarah Kelleher",
            firstRegion: "North Shore",
            second: "Megan Donovan",
            secondRegion: "South Shore",
          },
        ],
        memberIds: ["m_007", "m_015"],
      },
    ]);
  });

  it("warns about the missing handicap and the lone region", () => {
    expect(ofType(result, "missing_handicap").map((w) => w.memberIds)).toEqual([["m_009"]]);
    expect(ofType(result, "lone_region").map((w) => w.memberIds)).toEqual([["m_021"]]);
    expect(ofType(result, "missing_handicap")).toMatchObject([{ name: "Jake Lombardi" }]);
    expect(ofType(result, "lone_region")).toMatchObject([
      { name: "Dave Pelletier", region: "Worcester" },
    ]);
  });

  it("gives the same result whatever order members arrive in", () => {
    expect(pair([...members].reverse(), regions)).toEqual(result);
    expect(result.groups).toHaveLength(6);
  });
});

describe("pair with the fixtures, exact groups", () => {
  it("returns the best known arrangement", () => {
    const found = pair(members, regions).groups.map((g) => g.members.map((m) => m.id.slice(2)));
    expect(found).toEqual([
      ["001", "016", "018"],
      ["002", "003", "005"],
      ["004", "007", "015", "022"],
      ["006", "008", "009", "010"],
      ["011", "012", "013", "014"],
      ["017", "019", "020", "021"],
    ]);
  });
});

describe("pair keeps friends together", () => {
  // The hardcoded pair: Mike Sullivan (m_001) and Brian Costa (m_016).
  const together = (result: Pairings) =>
    result.groups.some(
      (g) => g.members.filter((m) => ["m_001", "m_016"].includes(m.id)).length === 2,
    );

  it("puts the two friends in the same group", () => {
    expect(together(pair(members, regions))).toBe(true);
  });

  it("does not break women_only to do it", () => {
    const club = [
      member("m_001", { gender: "female", groupPreference: "women_only" }),
      member("m_002", { gender: "female" }),
      member("m_003", { gender: "female" }),
      member("m_016"),
      member("m_017"),
      member("m_018"),
    ];
    const result = pair(club, regions);
    expect(womenOnlyRespected(result)).toBe(true);
    expect(together(result)).toBe(false);
  });

  it("does not add a group to do it", () => {
    // Together, the nine women would need three groups of 3 and the men a fourth one.
    const club = [
      member("m_001", { gender: "female", groupPreference: "women_only" }),
      member("m_016", { gender: "female" }),
      ...many(7, "w", { gender: "female", groupPreference: "women_only" }),
      ...many(3, "x"),
    ];
    const result = pair(club, regions);
    expect(sizes(result)).toEqual([4, 4, 4]);
    expect(together(result)).toBe(false);
  });
});

/** `count` members with ids starting with `prefix`. */
const many = (count: number, prefix: string, extra: Partial<Member> = {}) =>
  Array.from({ length: count }, (_, i) => member(`${prefix}${i}`, extra));
const woman = { gender: "female" } as const;
const womanOnly = { gender: "female", groupPreference: "women_only" } as const;

describe("pair chooses how many women join women-only groups", () => {
  it.each([
    { womenOnly: 1, women: 3, men: 5, expected: [3, 3, 3] },
    { womenOnly: 1, women: 5, men: 0, expected: [3, 3] },
    { womenOnly: 4, women: 2, men: 3, expected: [3, 3, 3] },
  ])(
    "avoids small groups with $womenOnly women_only, $women other women, $men men",
    ({ womenOnly, women, men, expected }) => {
      const result = pair(
        [...many(womenOnly, "o", womanOnly), ...many(women, "w", woman), ...many(men, "m")],
        regions,
      );
      expect(sizes(result)).toEqual(expected);
      expect(womenOnlyRespected(result)).toBe(true);
    },
  );

  it("leaves a far away woman out of the women-only group", () => {
    const result = pair(
      [
        ...many(1, "o", womanOnly),
        ...many(2, "w", woman),
        ...many(1, "x", { ...woman, region: "worcester" }),
        ...many(3, "m"),
        ...many(3, "n", { region: "worcester" }),
      ],
      regions,
    );
    expect(ofType(result, "distant_group")).toEqual([]);
  });
});

describe("pair prefers fewer groups", () => {
  it("over an arrangement with shorter drives", () => {
    const club = [
      ...many(2, "b", woman),
      ...many(2, "mw", { region: "metro_west" }),
      ...many(1, "no", { ...womanOnly, region: "north_shore" }),
      ...many(1, "nm", { region: "north_shore" }),
      ...many(2, "s", { ...woman, region: "south_shore" }),
      ...many(2, "ww", { ...woman, region: "worcester" }),
      ...many(2, "wm", { region: "worcester" }),
    ];
    expect(pair(club, regions).groups).toHaveLength(3);
  });
});

describe("pair rejects bad data", () => {
  it.each([
    ["unknown_gender", { gender: "Female" }, { id: "m1", value: "Female" }],
    ["unknown_preference", { groupPreference: "Women_only" }, { value: "Women_only" }],
    ["bad_handicap", { handicap: undefined }, { id: "m1" }],
    ["bad_handicap", { handicap: "12" }, { id: "m1" }],
    ["women_only_gender", { gender: "male", groupPreference: "women_only" }, { id: "m1" }],
    ["bad_name", { name: undefined }, { id: "m1" }],
    ["bad_name", { name: "" }, { id: "m1" }],
    ["unknown_region", { region: "cape_cod" }, { id: "m1", value: "cape_cod" }],
  ])("%s", (code, extra, params) => {
    const run = () => pair([member("m1", extra as Partial<Member>)], regions);
    expect(failure(run)).toMatchObject({ code, params });
  });

  it.each([null, "Mike"])("a member entry that is %s", (entry) => {
    const run = () => pair([member("m1"), entry as unknown as Member], regions);
    expect(failure(run)).toMatchObject({ code: "bad_member", params: { position: "2" } });
  });

  it.each([null, "Boston"])("a region entry that is %s", (entry) => {
    const run = () => pair([member("m1")], [regions[0]!, entry as unknown as Region]);
    expect(failure(run)).toMatchObject({ code: "bad_region", params: { position: "2" } });
  });

  it.each([undefined, "", 7])("a member id of %s", (id) => {
    const run = () => pair([member("m1", { id } as Partial<Member>)], regions);
    expect(failure(run)).toMatchObject({ code: "bad_id" });
  });

  it("a duplicate member id", () => {
    const run = () => pair([member("m1"), member("m1")], regions);
    expect(failure(run)).toMatchObject({ code: "duplicate_id", params: { id: "m1" } });
  });

  it("a region without a neighbors list", () => {
    const bad = [{ id: "boston", name: "Boston" }] as Region[];
    expect(failure(() => pair([member("m1")], bad))).toMatchObject({
      code: "no_neighbors",
      params: { region: "boston" },
    });
  });

  it("a duplicate region", () => {
    const run = () => pair([member("m1")], [...regions, regions[0]!]);
    expect(failure(run)).toMatchObject({
      code: "duplicate_region",
      params: { region: regions[0]!.id },
    });
  });

  it("a region without an id, which still gets a value for the message", () => {
    const bad = [{ name: "Boston" }] as Region[];
    expect(failure(() => pair([member("m1")], bad))).toMatchObject({
      params: { region: "undefined" },
    });
  });

  it.each([
    [
      "one-way",
      "cape",
      [
        { id: "boston", name: "Boston", neighbors: ["cape"] },
        { id: "cape", name: "Cape", neighbors: [] },
      ],
    ],
    ["unknown", "nowhere", [{ id: "boston", name: "Boston", neighbors: ["nowhere"] }]],
  ])("a %s neighbor link", (_, neighbor, bad) => {
    expect(failure(() => pair([member("m1")], bad))).toMatchObject({
      code: "bad_neighbor",
      params: { region: "boston", neighbor },
    });
  });
});

describe("pair with other data", () => {
  it("makes threesomes rather than a group of one", () => {
    const nine = Array.from({ length: 9 }, (_, i) => member(`m${i}`));
    expect(sizes(pair(nine, regions))).toEqual([3, 3, 3]);
  });

  it("does not treat a missing handicap as 0", () => {
    // As 0, the member without a handicap would be swapped in with the low handicaps.
    const handicaps = [null, 30, 31, 32, 1, 2, 3, 4];
    const result = pair(
      handicaps.map((handicap, i) => member(`m${i}`, { handicap })),
      regions,
    );
    const unknown = result.groups.find((g) => g.members.some((m) => m.handicap === null));
    expect(unknown?.members.map((m) => m.handicap)).toEqual([null, 30, 31, 32]);
  });

  it("keeps women_only with women even if that makes a small group, and says so", () => {
    const few = [
      member("w1", { gender: "female", groupPreference: "women_only" }),
      member("w2", { gender: "female" }),
      ...Array.from({ length: 6 }, (_, i) => member(`m${i}`)),
    ];
    const result = pair(few, regions);
    expect(ids(result)).toHaveLength(8);
    expect(womenOnlyRespected(result)).toBe(true);
    expect(ofType(result, "small_group").map((w) => w.memberIds)).toEqual([["w1", "w2"]]);
    expect(ofType(result, "small_group")).toMatchObject([{ count: 2 }]);
  });

  it("keeps as few groups as possible, even if threesomes would be closer", () => {
    const fourTowns = ["boston", "north_shore", "south_shore", "worcester"].flatMap((region) =>
      many(3, region, { region }),
    );
    expect(sizes(pair(fourTowns, regions))).toEqual([4, 4, 4]);
  });

  it("does not reorder the caller's members", () => {
    const input = [member("b"), member("a"), member("c")];
    pair(input, regions);
    expect(input.map((m) => m.id)).toEqual(["b", "a", "c"]);
  });

  it("handles a few hundred members quickly", { timeout: 600_000 }, () => {
    const towns = regions.map((r) => r.id);
    const club = Array.from({ length: 400 }, (_, i) =>
      member(`m${String(i).padStart(3, "0")}`, {
        region: towns[(i * 7) % towns.length]!,
        handicap: (i * 13) % 30,
        ...(i % 5 === 0 ? womanOnly : i % 7 === 0 ? woman : {}),
      }),
    );
    const start = performance.now();
    const result = pair(club, regions);
    expect(performance.now() - start).toBeLessThan(60_000);
    expect(ids(result)).toHaveLength(400);
  });
});

describe("pair weighs long drives more than short ones", () => {
  // Five towns in a line: the hops between two of them is how far apart they are here.
  const towns = ["a", "b", "c", "d", "e"];
  const line: Region[] = towns.map((id, i) => ({
    id,
    name: id,
    neighbors: towns.filter((_, j) => Math.abs(i - j) === 1),
  }));

  it.each([
    { from: 2, homes: "cdddee" },
    { from: 3, homes: "abccde" },
  ])("keeps members $from or more hops apart out of a group: $homes", ({ from, homes }) => {
    const result = pair(
      [...homes].map((region, i) => member(`m${i}`, { region })),
      line,
    );
    for (const group of result.groups) {
      const at = group.members.map((m) => towns.indexOf(m.region));
      expect(Math.max(...at) - Math.min(...at)).toBeLessThan(from);
    }
  });
});
