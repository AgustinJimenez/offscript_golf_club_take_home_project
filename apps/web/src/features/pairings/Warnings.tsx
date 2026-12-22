import type { Warning } from "@offscript/shared";
import { useTranslation } from "react-i18next";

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
    <section className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900">
      <h2 className="font-semibold">{t("warnings.title")}</h2>
      <ul className="mt-1 list-disc pl-5 text-sm">
        {warnings.map((warning, index) => (
          <li key={index}>{text(warning)}</li>
        ))}
      </ul>
    </section>
  );
}
