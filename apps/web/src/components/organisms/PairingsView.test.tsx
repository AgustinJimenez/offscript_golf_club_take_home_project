import type { Member, PairingsResponse } from "@offscript/shared";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PairingsView } from "./PairingsView";

const member = (id: string, extra: Partial<Member> = {}): Member => ({
  id,
  name: `Name ${id}`,
  region: "north_shore",
  handicap: 12,
  gender: "male",
  groupPreference: "any",
  ...extra,
});

const data: PairingsResponse = {
  month: "2027-04",
  regions: [{ id: "north_shore", name: "North Shore", neighbors: [] }],
  groups: [
    { members: [member("a"), member("b", { handicap: null })] },
    { members: [member("c", { gender: "female", groupPreference: "women_only" })] },
  ],
  warnings: [{ type: "missing_handicap", name: "Name b", memberIds: ["b"] }],
};

describe("PairingsView", () => {
  const html = renderToStaticMarkup(<PairingsView data={data} />);

  it("shows the month in words", () => {
    expect(html).toContain("April 2027");
  });

  it("shows warnings above the groups", () => {
    const warning = html.indexOf("Name b has no handicap.");
    expect(warning).toBeGreaterThan(-1);
    expect(html).toContain("Warnings");
    expect(warning).toBeLessThan(html.indexOf("Group 1"));
  });

  it("shows each member with the region name and handicap", () => {
    expect(html).toContain("Name a");
    expect(html).toContain("North Shore");
    expect(html).not.toContain("north_shore");
    expect(html).toContain("12.0");
    expect(html).toContain("—");
    expect(html).toContain("Group 2");
  });

  it("marks only the women-only group", () => {
    expect(html.match(/Women only/g)).toHaveLength(1);
    expect(html.indexOf("Women only")).toBeGreaterThan(html.indexOf("Group 2"));
  });

  it("writes every kind of warning", () => {
    const all = renderToStaticMarkup(
      <PairingsView
        data={{
          ...data,
          warnings: [
            {
              type: "distant_group",
              group: 2,
              pairs: [
                { first: "Ann", firstRegion: "North", second: "Bea", secondRegion: "South" },
                { first: "Cat", firstRegion: "East", second: "Dee", secondRegion: "West" },
              ],
              memberIds: [],
            },
            { type: "small_group", group: 3, count: 1, memberIds: [] },
            { type: "small_group", group: 4, count: 2, memberIds: [] },
            { type: "lone_region", name: "Eve", region: "Worcester", memberIds: [] },
          ],
        }}
      />,
    );
    expect(all).toContain(
      "Group 2 has members who do not live in neighboring regions: " +
        "Ann (North) and Bea (South); Cat (East) and Dee (West).",
    );
    expect(all).toContain("Group 3 has only 1 member.");
    expect(all).toContain("Group 4 has only 2 members.");
    expect(all).toContain("Eve is the only member in Worcester.");
  });

  it("counts players and groups", () => {
    expect(html).toContain("3 players in 2 groups");
  });

  it("leaves out the warnings box when there are none", () => {
    const clean = renderToStaticMarkup(<PairingsView data={{ ...data, warnings: [] }} />);
    expect(clean).not.toContain("Warnings");
  });
});
