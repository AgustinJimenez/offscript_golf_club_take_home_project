import type { ApiError } from "@offscript/shared";

/** A failed request. `body` is what the API said, or `null` if it gave no reason. */
export class RequestError extends Error {
  readonly body: ApiError | null;

  constructor(body: ApiError | null) {
    super(body?.code ?? "no answer");
    this.body = body;
  }
}

export async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  // When the API is down, the dev proxy answers with an empty body.
  const body = (await res.json().catch(() => null)) as unknown;
  if (res.ok && body) return body as T;
  const reason = body && typeof body === "object" && "code" in body ? (body as ApiError) : null;
  throw new RequestError(reason);
}
