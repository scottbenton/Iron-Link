import { useTranslation } from "react-i18next";

import { InitiativeChip } from "ui/game/InitiativeChip";
import { toTitleCase } from "ui/game/shared";

import { useOptimisticValue } from "hooks/useOptimisticValue";

import { usePositionRule } from "stores/dataswornTree.store";

import { NO_POSITION, getPositionOptions } from "./getPositionOptions";

export interface CharacterInitiativeChipProps {
  /** A key of the rules' position states, or null out of combat. */
  position: string | null | undefined;
  /**
   * Saves a new position, which the chip shows at once. Without it the chip
   * only shows the position.
   */
  onPositionChange?: (position: string | null) => Promise<unknown>;
}

// A character's position in a fight in the active rules' words: Starforged's
// position, Ironsworn's initiative. Rules without one show no chip.
export function CharacterInitiativeChip(props: CharacterInitiativeChipProps) {
  const { position: savedPosition = null, onPositionChange } = props;
  const { t } = useTranslation();
  const rule = usePositionRule();
  const [position, changePosition] = useOptimisticValue(
    savedPosition,
    onPositionChange,
  );

  if (!rule) return null;

  return (
    <InitiativeChip
      status={position ?? rule.starting_state ?? NO_POSITION}
      options={getPositionOptions(
        rule,
        position,
        t("datasworn.out-of-combat", "Out of Combat"),
      )}
      changeLabel={toTitleCase(rule.label)}
      onStatusChange={
        changePosition &&
        ((status) => changePosition(status === NO_POSITION ? null : status))
      }
    />
  );
}
