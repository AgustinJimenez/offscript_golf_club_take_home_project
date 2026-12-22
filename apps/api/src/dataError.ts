import type { ErrorCode } from "@offscript/shared";

/** A problem with the data files. It carries a code; the page holds the wording. */
export class DataError extends Error {
  readonly code: ErrorCode;
  readonly params: Record<string, string>;

  constructor(code: ErrorCode, params: Record<string, string> = {}) {
    super(`${code} ${JSON.stringify(params)}`);
    this.code = code;
    this.params = params;
  }
}
