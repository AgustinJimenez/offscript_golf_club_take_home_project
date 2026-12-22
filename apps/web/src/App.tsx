import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { fetchPairings, type State } from "./features/pairings/fetchPairings";
import { PairingsView } from "./features/pairings/PairingsView";
import "./i18n";
import { errorText } from "./i18n/errorText";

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
