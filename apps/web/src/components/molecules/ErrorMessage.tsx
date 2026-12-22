import type { ApiError } from "@offscript/shared";
import { useTranslation } from "react-i18next";
import "../../i18n";
import { errorText } from "../../i18n/errorText";
import { Alert } from "../atoms/Alert";

/** Why the pairings did not load. `null` means the API did not answer. */
export function ErrorMessage({ error }: { error: ApiError | null }) {
  const { t } = useTranslation();
  return (
    <Alert tone="error">
      {t("app.loadFailed", { reason: error ? errorText(error) : t("app.unreachable") })}
    </Alert>
  );
}
