import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { fetchPairings, type State } from "../../api/fetchPairings";
import "../../i18n";
import { ErrorMessage } from "../molecules/ErrorMessage";
import { PairingsView } from "../organisms/PairingsView";
import { PageLayout } from "../templates/PageLayout";

export function PairingsPage() {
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
    <PageLayout title={t("app.title")}>
      {state.status === "loading" && <p className="text-gray-600">{t("app.loading")}</p>}
      {state.status === "error" && <ErrorMessage error={state.error} />}
      {state.status === "ready" && <PairingsView data={state.data} />}
    </PageLayout>
  );
}
