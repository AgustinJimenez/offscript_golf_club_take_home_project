import type { Member, PairingsResponse, Region } from "@offscript/shared";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { pair } from "./pairing";

async function readJson(dir: string, file: string): Promise<unknown> {
  const text = await readFile(join(dir, file), "utf8").catch(() => {
    throw new Error(`Could not read ${file}`);
  });
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`${file} is not valid JSON`);
  }
}

/** Reads the data files and pairs this month's members. `pair` checks the values inside them. */
export async function loadPairings(dir: string): Promise<PairingsResponse> {
  const { month, members } = ((await readJson(dir, "members.json")) ?? {}) as {
    month?: string;
    members?: Member[];
  };
  if (typeof month !== "string" || !Array.isArray(members)) {
    throw new Error('members.json needs "month" and "members"');
  }
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw new Error('members.json "month" must look like "2027-04"');
  }
  const { regions } = ((await readJson(dir, "regions.json")) ?? {}) as { regions?: Region[] };
  if (!Array.isArray(regions)) throw new Error('regions.json needs "regions"');

  return { month, regions, ...pair(members, regions) };
}
