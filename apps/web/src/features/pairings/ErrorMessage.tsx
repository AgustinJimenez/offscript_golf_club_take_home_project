import type { ApiError } from "@offscript/shared";
import { useTranslation } from "react-i18next";
import "../../i18n";
import { errorText } from "../../i18n/errorText";

/** Why the pairings did not load. `null` means the API did not answer. */
export function ErrorMessage({ error }: { error: ApiError | null }) {
  const { t } = useTranslation();
  return (
    <p role="alert" className="mt-4 rounded-lg border border-red-300 bg-red-50 p-4 text-red-800">
      {t("app.loadFailed", { reason: error ? errorText(error) : t("app.unreachable") })}
    </p>
  );
}
