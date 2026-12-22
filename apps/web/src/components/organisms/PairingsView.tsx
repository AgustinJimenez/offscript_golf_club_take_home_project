import type { PairingsResponse } from "@offscript/shared";
import { useTranslation } from "react-i18next";
import "../../i18n";
import { GroupCard } from "./GroupCard";
import { Warnings } from "./Warnings";

/** "2027-04" becomes "April 2027". */
function monthName(month: string, language: string) {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString(language, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function PairingsView({ data }: { data: PairingsResponse }) {
  const { t, i18n } = useTranslation();
  const regionNames = new Map(data.regions.map((r) => [r.id, r.name]));
  const players = data.groups.reduce((total, group) => total + group.members.length, 0);
  return (
    <div className="space-y-4">
      <p className="text-gray-600">
        {t("view.summary", {
          month: monthName(data.month, i18n.language),
          players: t("view.players", { count: players }),
          groups: t("view.groups", { count: data.groups.length }),
        })}
      </p>
      <Warnings warnings={data.warnings} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.groups.map((group, index) => (
          <GroupCard
            key={group.members[0]?.id ?? index}
            number={index + 1}
            group={group}
            regionNames={regionNames}
          />
        ))}
      </div>
    </div>
  );
}
