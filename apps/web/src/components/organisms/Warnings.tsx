import type { Warning } from "@offscript/shared";
import { useTranslation } from "react-i18next";
import { Alert } from "../atoms/Alert";

export function Warnings({ warnings }: { warnings: Warning[] }) {
  const { t } = useTranslation();
  const text = (warning: Warning) => {
    const pairList =
      warning.type === "distant_group"
        ? warning.pairs.map((pair) => t("warnings.pair", { ...pair })).join("; ")
        : undefined;
    return t(`warnings.${warning.type}`, { ...warning, pairList });
  };
  if (warnings.length === 0) return null;
  return (
    <Alert tone="warning">
      <h2 className="font-semibold">{t("warnings.title")}</h2>
      <ul className="mt-1 list-disc pl-5 text-sm wrap-anywhere">
        {warnings.map((warning, index) => (
          <li key={index}>{text(warning)}</li>
        ))}
      </ul>
    </Alert>
  );
}
