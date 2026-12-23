import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { IconTileButton } from "ui/game/IconTileButton";

import { IconDefinition } from "types/Icon.type";

import { WorldIconPickerDialog } from "../WorldIconPickerDialog";
import { WorldCategoryIcon } from "./WorldCategoryIcon";
import { categoryIconName } from "./categoryIcons";
import { IconPickerCategory } from "./iconPickerOrder";

export interface WorldCategoryIconPickerProps {
  value: IconDefinition | null;
  // Its name and what it supports, to put the icons that fit it first.
  category?: IconPickerCategory | null;
  onChange: (value: IconDefinition | null) => void;
  disabled?: boolean;
}

// The category's icon as a square tile. Clicking it opens the icon dialog.
export function WorldCategoryIconPicker(props: WorldCategoryIconPickerProps) {
  const { value, category, onChange, disabled } = props;
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);
  const label = t("worlds.categories.choose-icon", "Choose category icon");
  return (
    <>
      <IconTileButton
        label={label}
        tooltip={value?.key ? categoryIconName(value.key) : undefined}
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        {value?.key ? (
          <WorldCategoryIcon icon={value} size="xlarge" />
        ) : undefined}
      </IconTileButton>
      {open && !disabled && (
        <WorldIconPickerDialog
          value={value}
          category={category}
          title={label}
          onSave={onChange}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
