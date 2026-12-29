import type { ApiError, PairingsResponse } from "@offscript/shared";
import { cp, mkdtemp, rm, writeFile } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { createApp } from "./app";

const fixtures = fileURLToPath(new URL("../../../fixtures", import.meta.url));
const temporary: string[] = [];
afterAll(() => Promise.all(temporary.map((dir) => rm(dir, { recursive: true }))));

/** Starts the app on a free port, makes one request and stops it. */
async function get(path: string, dir?: string) {
  const server = createApp(dir).listen(0);
  try {
    const { port } = server.address() as AddressInfo;
    const res = await fetch(`http://localhost:${port}${path}`);
    return { status: res.status, body: (await res.json().catch(() => null)) as unknown };
  } finally {
    server.close();
  }
}

/** A copy of the fixtures with `members.json` replaced, or removed if `content` is missing. */
async function fixturesWith(content?: string) {
  const dir = await mkdtemp(join(tmpdir(), "fixtures-"));
  temporary.push(dir);
  await cp(fixtures, dir, { recursive: true });
  const file = join(dir, "members.json");
  if (content === undefined) await rm(file);
  else await writeFile(file, content);
  return dir;
}

describe("GET /api/pairings", () => {
  it("returns this month's groups, warnings and regions", async () => {
    const { status, body } = await get("/api/pairings");
    expect(status).toBe(200);
    const result = body as PairingsResponse;
    expect(result.month).toBe("2027-04");
    expect(result.groups).toHaveLength(6);
    expect(result.warnings).toHaveLength(3);
    expect(result.regions.map((r) => r.name)).toContain("North Shore");
  });

  const member = { id: "m1", name: "A", region: "cape_cod", handicap: 1, gender: "male" };
  it.each([
    ["a missing file", undefined, "unreadable_file", { file: "members.json" }],
    ["broken JSON", "{ nope", "invalid_json", { file: "members.json" }],
    ["no member list", '{ "month": "2027-04" }', "missing_members", {}],
    ["a month in words", '{ "month": "April 2027", "members": [] }', "bad_month", {}],
    ["a month that does not exist", '{ "month": "2027-13", "members": [] }', "bad_month", {}],
    [
      "bad member data",
      JSON.stringify({ month: "2027-04", members: [{ ...member, groupPreference: "any" }] }),
      "unknown_region",
      { id: "m1", value: "cape_cod" },
    ],
    [
      "an empty member entry",
      '{ "month": "2027-04", "members": [null] }',
      "bad_member",
      { position: "1" },
    ],
    [
      "an unexpected failure",
      // An id that cannot be turned into text breaks the check itself.
      '{ "month": "2027-04", "members": [{ "id": { "toString": 1 } }] }',
      "unknown",
      { message: expect.stringMatching(/^Cannot /) as string },
    ],
  ])("explains %s", async (_, content, code, params) => {
    const { status, body } = await get("/api/pairings", await fixturesWith(content));
    expect(status).toBe(500);
    expect(body as ApiError).toEqual({ code, params });
  });
});

describe("GET /api/health", () => {
  it("answers ok", async () => {
    expect(await get("/api/health")).toEqual({ status: 200, body: { status: "ok" } });
  });
});
