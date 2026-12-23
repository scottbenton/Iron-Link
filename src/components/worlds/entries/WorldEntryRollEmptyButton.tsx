import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { DiceFiveIcon } from "ui/icons";

import { IWorldEntry } from "services/worldEntries.service";

import { useWorldEntryRollEmpty } from "./useWorldEntryRollEmpty";

// Roll empty fields as a button. Shown while there is a field to roll; once a
// roll leaves none, it stays, disabled, until focus leaves it, so focus is
// never dropped.
export function WorldEntryRollEmptyButton(props: {
  entry: IWorldEntry;
  onError: (cause: unknown) => void;
}) {
  const { entry, onError } = props;
  const { t } = useTranslation();
  const { available, rolling, roll } = useWorldEntryRollEmpty(entry, onError);
  const [used, setUsed] = useState(false);
  if (!available && !used) return null;

  return (
    <Button
      variant="ghost"
      startIcon={<DiceFiveIcon />}
      disabled={rolling || !available}
      focusableWhenDisabled
      onClick={() => {
        setUsed(true);
        roll();
      }}
      onBlur={() => setUsed(false)}
    >
      {t("worlds.entries.roll-empty", "Roll empty fields")}
    </Button>
  );
}
