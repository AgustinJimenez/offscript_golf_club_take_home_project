import type { ApiError, PairingsResponse } from "@offscript/shared";

export type State =
  | { status: "loading" }
  | { status: "error"; error: ApiError | null }
  | { status: "ready"; data: PairingsResponse };

export async function fetchPairings(): Promise<State> {
  const res = await fetch("/api/pairings");
  // When the API is down, the dev proxy answers with an empty body.
  const body = (await res.json().catch(() => null)) as PairingsResponse | ApiError | null;
  if (body && "code" in body) return { status: "error", error: body };
  if (!res.ok || !body) return { status: "error", error: null };
  return { status: "ready", data: body };
}
