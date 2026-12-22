import type { Group, PairingsResponse, Warning } from "@offscript/shared";
import { useTranslation } from "react-i18next";
import "./i18n";

/** "2027-04" becomes "April 2027". */
function monthName(month: string, language: string) {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString(language, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function Warnings({ warnings }: { warnings: Warning[] }) {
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

interface GroupCardProps {
  number: number;
  group: Group;
  regionNames: Map<string, string>;
}

function GroupCard({ number, group, regionNames }: GroupCardProps) {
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
