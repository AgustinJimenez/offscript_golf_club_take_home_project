import type { Group } from "@offscript/shared";
import { useTranslation } from "react-i18next";

interface GroupCardProps {
  number: number;
  group: Group;
  regionNames: Map<string, string>;
}

export function GroupCard({ number, group, regionNames }: GroupCardProps) {
  const { t } = useTranslation();
  const womenOnly = group.members.some((m) => m.groupPreference === "women_only");
  return (
    <article className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <header className="flex items-center justify-between">
        <h2 className="font-semibold text-emerald-800">{t("view.group", { number })}</h2>
        {womenOnly && (
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-800">
            {t("view.womenOnly")}
          </span>
        )}
      </header>
      <ul className="mt-2 divide-y divide-gray-100">
        {group.members.map((member) => (
          <li key={member.id} className="flex items-baseline justify-between gap-3 py-2">
            <div>
              <p className="font-medium">{member.name}</p>
              <p className="text-sm text-gray-500">
                {regionNames.get(member.region) ?? member.region}
              </p>
            </div>
            <p className="text-sm whitespace-nowrap text-gray-600">
              {t("view.handicap", { value: member.handicap?.toFixed(1) ?? "—" })}
            </p>
          </li>
        ))}
      </ul>
    </article>
  );
}
