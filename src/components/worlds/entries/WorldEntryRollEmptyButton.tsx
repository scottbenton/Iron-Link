import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { DiceFiveIcon } from "ui/icons";

import { IWorldEntry } from "services/worldEntries.service";

import { useWorldEntryRollEmpty } from "./useWorldEntryRollEmpty";

// Roll empty fields as a button. Shown only while there is a field to roll.
export function WorldEntryRollEmptyButton(props: {
  entry: IWorldEntry;
  onError: (cause: unknown) => void;
}) {
  const { entry, onError } = props;
  const { t } = useTranslation();
  const { available, rolling, roll } = useWorldEntryRollEmpty(entry, onError);
  if (!available) return null;

  return (
    <Button
      variant="ghost"
      startIcon={<DiceFiveIcon />}
      disabled={rolling}
      onClick={roll}
    >
      {t("worlds.entries.roll-empty", "Roll empty fields")}
    </Button>
  );
}
