import type { Group } from "@offscript/shared";
import { useTranslation } from "react-i18next";
import { Badge } from "../atoms/Badge";
import { PlayerRow } from "../molecules/PlayerRow";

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
        {womenOnly && <Badge label={t("view.womenOnly")} />}
      </header>
      <ul className="mt-2 divide-y divide-gray-100">
        {group.members.map((member) => (
          <PlayerRow
            key={member.id}
            member={member}
            regionName={regionNames.get(member.region) ?? member.region}
          />
        ))}
      </ul>
    </article>
  );
}
