import { afterEach, describe, expect, it, vi } from "vitest";
import { getJson, RequestError } from "./client";

const answer = (body: string, status = 200) =>
  vi.stubGlobal("fetch", () => Promise.resolve(new Response(body, { status })));
const failure = () => getJson("/api/anything").catch((error: unknown) => error);

afterEach(() => vi.unstubAllGlobals());

describe("getJson", () => {
  it("returns the body", async () => {
    answer('{"month":"2027-04"}');
    expect(await getJson("/api/anything")).toEqual({ month: "2027-04" });
  });

  it("returns a successful body even if it has a code field", async () => {
    answer('{"code":"abc"}');
    expect(await getJson("/api/anything")).toEqual({ code: "abc" });
  });

  it("throws what the API says went wrong", async () => {
    answer('{"code":"bad_month","params":{}}', 500);
    const error = await failure();
    expect(error).toBeInstanceOf(RequestError);
    expect(error).toMatchObject({ body: { code: "bad_month", params: {} } });
  });

  it.each([
    ["an empty answer", "", 502],
    ["an error without a code", "{}", 500],
  ])("throws with no body on %s", async (_, body, status) => {
    answer(body, status);
    expect(await failure()).toMatchObject({ body: null });
  });
});
