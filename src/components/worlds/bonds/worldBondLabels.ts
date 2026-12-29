import { TFunction } from "i18next";

// "Kira", "Kira and Vex", "Kira, Vex and Nova".
export function formatNames(names: string[], t: TFunction): string {
  if (names.length <= 1) return names[0] ?? "";
  return t("worlds.bonds.name-list", "{{list}} and {{last}}", {
    list: names.slice(0, -1).join(", "),
    last: names[names.length - 1],
  });
}
