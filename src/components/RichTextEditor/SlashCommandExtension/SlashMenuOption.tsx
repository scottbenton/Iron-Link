import { type ComponentProps, forwardRef } from "react";
import { useTranslation } from "react-i18next";

import { ListItemButton, ListItemEnd, ListItemText } from "ui/components/List";
import { formatRollValue } from "ui/game/MoveCard";
import { formatSigned } from "ui/game/shared";

import type { SlashOption } from "./getSlashSections";

export interface SlashMenuOptionProps
  extends ComponentProps<typeof ListItemButton> {
  option: SlashOption;
}

/**
 * One row of the slash menu. A move or oracle shows the categories it sits
 * in under its name, which tell apart those that share one; a stat shows
 * its value.
 */
export const SlashMenuOption = forwardRef<
  HTMLButtonElement,
  SlashMenuOptionProps
>(function SlashMenuOption(props, ref) {
  const { option, ...rest } = props;
  const { t } = useTranslation();

  if (option.kind === "choice") {
    const { option: roll, adds } = option.choice;
    return (
      <ListItemButton ref={ref} render={<li />} {...rest}>
        <ListItemText
          primary={roll.label}
          secondary={
            adds !== 0
              ? t("notes.slash.adds", "{{adds}} from Adds", {
                  adds: formatSigned(adds),
                })
              : undefined
          }
        />
        <ListItemEnd>{formatRollValue(roll)}</ListItemEnd>
      </ListItemButton>
    );
  }

  const { name, path } = option.entry;
  return (
    <ListItemButton
      ref={ref}
      render={<li />}
      aria-label={[name, ...path].join(", ")}
      {...rest}
    >
      <ListItemText primary={name} secondary={path.join(" › ")} />
    </ListItemButton>
  );
});
