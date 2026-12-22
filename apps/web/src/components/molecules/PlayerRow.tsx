import type { Member } from "@offscript/shared";
import { useTranslation } from "react-i18next";

export function PlayerRow({ member, regionName }: { member: Member; regionName: string }) {
  const { t } = useTranslation();
  return (
    <li className="flex items-baseline justify-between gap-3 py-2">
      <div className="min-w-0 wrap-anywhere">
        <p className="font-medium">{member.name}</p>
        <p className="text-sm text-gray-500">{regionName}</p>
      </div>
      <p className="text-sm whitespace-nowrap text-gray-600">
        {t("view.handicap", { value: member.handicap?.toFixed(1) ?? "—" })}
      </p>
    </li>
  );
}
