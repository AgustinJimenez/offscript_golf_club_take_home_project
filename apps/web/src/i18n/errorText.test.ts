import type { ErrorCode } from "@offscript/shared";
import { describe, expect, it } from "vitest";
import { errorText } from "./errorText";
import { en } from "./en";

describe("errorText", () => {
  it("fills in the values from the API", () => {
    const error = { code: "unknown_region", params: { id: "m1", value: "cape_cod" } } as const;
    expect(errorText(error)).toBe('Member m1: unknown region "cape_cod"');
  });

  it("leaves no placeholder unfilled", () => {
    const params = {
      id: "1",
      value: "2",
      region: "3",
      neighbor: "4",
      file: "5",
      message: "6",
      position: "7",
    };
    for (const code of Object.keys(en.errors) as ErrorCode[]) {
      expect(errorText({ code, params })).not.toMatch(/\{\{|errors\./);
    }
  });
});
