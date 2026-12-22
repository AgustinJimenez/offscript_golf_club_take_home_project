import type { ApiError, PairingsResponse } from "@offscript/shared";
import { useEffect, useState } from "react";
import { PairingsView } from "./PairingsView";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: PairingsResponse };

async function fetchPairings(): Promise<PairingsResponse> {
  const res = await fetch("/api/pairings");
  // When the API is down, the dev proxy answers with an empty body.
  const body = (await res.json().catch(() => null)) as PairingsResponse | ApiError | null;
  if (body && "error" in body) throw new Error(body.error);
  if (!res.ok || !body) throw new Error("Could not reach the API.");
  return body;
}

export function App() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    fetchPairings()
      .then((data) => setState({ status: "ready", data }))
      .catch((error: Error) => setState({ status: "error", message: error.message }));
  }, []);

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-bold">Offscript Golf Club pairings</h1>
      {state.status === "loading" && <p className="text-gray-600">Loading pairings…</p>}
      {state.status === "error" && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-300 bg-red-50 p-4 text-red-800"
        >
          Could not load the pairings: {state.message}
        </p>
      )}
      {state.status === "ready" && <PairingsView data={state.data} />}
    </main>
  );
}
