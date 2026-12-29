import type { ErrorCode, Warning } from "@offscript/shared";

/** Every text on the page. `_one` and `_other` are picked by the `count` value. */
export const en = {
  app: {
    title: "Offscript Golf Club pairings",
    loading: "Loading pairings…",
    loadFailed: "Could not load the pairings: {{reason}}",
    unreachable: "Could not reach the API.",
  },
  view: {
    summary: "{{month}} · {{players}} in {{groups}}",
    players_one: "{{count}} player",
    players_other: "{{count}} players",
    groups_one: "{{count}} group",
    groups_other: "{{count}} groups",
    group: "Group {{number}}",
    womenOnly: "Women only",
    handicap: "HCP {{value}}",
  },
  warnings: {
    title: "Warnings",
    distant_group:
      "Group {{group}} has members who do not live in neighboring regions: {{pairList}}.",
    pair: "{{first}} ({{firstRegion}}) and {{second}} ({{secondRegion}})",
    small_group_one: "Group {{group}} has only {{count}} member.",
    small_group_other: "Group {{group}} has only {{count}} members.",
    missing_handicap: "{{name}} has no handicap.",
    lone_region: "{{name}} is the only member in {{region}}.",
    // No "satisfies" entry for small_group: it is written as its two plural forms.
  } satisfies Record<Exclude<Warning["type"], "small_group">, string> & Record<string, string>,
  errors: {
    unreadable_file: "Could not read {{file}}",
    invalid_json: "{{file}} is not valid JSON",
    missing_members: 'members.json needs "month" and "members"',
    missing_regions: 'regions.json needs "regions"',
    bad_month: 'members.json "month" must look like "2027-04"',
    bad_region: "regions.json: region number {{position}} must be an object",
    bad_member: "members.json: member number {{position}} must be an object",
    duplicate_region: 'Duplicate region "{{region}}"',
    no_neighbors: 'Region "{{region}}" has no neighbors list',
    bad_neighbor: 'Region "{{region}}" has a one-way or unknown neighbor "{{neighbor}}"',
    bad_id: "Member {{id}}: id must be a non-empty string",
    duplicate_id: "Member {{id}}: duplicate id",
    bad_name: "Member {{id}}: name must be a non-empty string",
    unknown_region: 'Member {{id}}: unknown region "{{value}}"',
    unknown_gender: 'Member {{id}}: unknown gender "{{value}}"',
    unknown_preference: 'Member {{id}}: unknown groupPreference "{{value}}"',
    bad_handicap: "Member {{id}}: handicap must be a number or null",
    women_only_gender: "Member {{id}}: women_only is only supported for women",
    unknown: "{{message}}",
  } satisfies Record<ErrorCode, string>,
};
