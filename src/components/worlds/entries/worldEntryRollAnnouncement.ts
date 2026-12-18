import { TFunction } from "i18next";

import type { WorldFieldValue } from "services/worldEntryFieldValues.service";

export interface WorldEntryRollResult {
  field: string;
  value: WorldFieldValue;
}

// What a roll put in a field or the entry's name, read out as
// "{field}: {value}". Several rolls at once make one message.
export function getWorldEntryRollAnnouncement(
  t: TFunction,
  results: WorldEntryRollResult[],
): string {
  return results
    .map(({ field, value }) =>
      t("worlds.entries.rolled", "{{field}}: {{value}}", {
        field,
        value: Array.isArray(value) ? value.join(", ") : value,
      }),
    )
    .join("; ");
}
