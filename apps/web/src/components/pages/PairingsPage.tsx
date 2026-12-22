import { useTranslation } from "react-i18next";
import { RequestError } from "../../api/client";
import { usePairings } from "../../api/pairings";
import { ErrorMessage } from "../molecules/ErrorMessage";
import { PairingsView } from "../organisms/PairingsView";
import { PageLayout } from "../templates/PageLayout";

export function PairingsPage() {
  const { t } = useTranslation();
  const { data, error, isPending } = usePairings();

  return (
    <PageLayout title={t("app.title")}>
      {isPending && <p className="text-gray-600">{t("app.loading")}</p>}
      {error && <ErrorMessage error={error instanceof RequestError ? error.body : null} />}
      {data && <PairingsView data={data} />}
    </PageLayout>
  );
}
