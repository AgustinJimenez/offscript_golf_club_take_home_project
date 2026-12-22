import type { ApiError, PairingsResponse } from "@offscript/shared";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { errorText } from "./errorText";
import "./i18n";
import { PairingsView } from "./PairingsView";

type State =
  | { status: "loading" }
  | { status: "error"; error: ApiError | null }
  | { status: "ready"; data: PairingsResponse };

async function fetchPairings(): Promise<State> {
  const res = await fetch("/api/pairings");
  // When the API is down, the dev proxy answers with an empty body.
  const body = (await res.json().catch(() => null)) as PairingsResponse | ApiError | null;
  if (body && "code" in body) return { status: "error", error: body };
  if (!res.ok || !body) return { status: "error", error: null };
  return { status: "ready", data: body };
}

export function App() {
  const { t } = useTranslation();
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    fetchPairings()
      .then(setState)
      .catch(() => setState({ status: "error", error: null }));
  }, []);

  useEffect(() => {
    document.title = t("app.title");
  }, [t]);

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-bold">{t("app.title")}</h1>
      {state.status === "loading" && <p className="text-gray-600">{t("app.loading")}</p>}
      {state.status === "error" && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-300 bg-red-50 p-4 text-red-800"
        >
          {t("app.loadFailed", {
            reason: state.error ? errorText(state.error) : t("app.unreachable"),
          })}
        </p>
      )}
      {state.status === "ready" && <PairingsView data={state.data} />}
    </main>
  );
}
