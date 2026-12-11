import { useTranslation } from "react-i18next";

import { MenuItem } from "ui/components/Menu";
import { DiceFiveIcon } from "ui/icons";

import { IWorldEntry } from "services/worldEntries.service";

import { useWorldEntryRollEmpty } from "./useWorldEntryRollEmpty";

// Roll empty fields as a menu item, for a header with no room for the
// button. Shown only while there is a field to roll.
export function WorldEntryRollEmptyMenuItem(props: {
  entry: IWorldEntry;
  onError: (cause: unknown) => void;
}) {
  const { entry, onError } = props;
  const { t } = useTranslation();
  const { available, rolling, roll } = useWorldEntryRollEmpty(entry, onError);
  if (!available) return null;

  return (
    <MenuItem icon={<DiceFiveIcon />} disabled={rolling} onClick={roll}>
      {t("worlds.entries.roll-empty", "Roll empty fields")}
    </MenuItem>
  );
}
