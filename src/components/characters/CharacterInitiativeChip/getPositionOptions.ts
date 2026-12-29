import { Datasworn } from "@datasworn-community/core";

import type { InitiativeOption } from "ui/game/InitiativeChip";
import { toTitleCase } from "ui/game/shared";

/** The chip's value for a character with no position. */
export const NO_POSITION = "";

/**
 * The positions a character can take, best first, then out of combat. Rules
 * with a starting state always give a character a position, so those have no
 * out of combat. A saved position the rules don't declare is offered too,
 * named after its key, so the chip can show it.
 */
export function getPositionOptions(
  rule: Datasworn.PositionRule,
  position: string | null,
  outOfCombatLabel: string,
): InitiativeOption[] {
  const options: InitiativeOption[] = [...rule.order].reverse().map((key) => ({
    value: key,
    label: toTitleCase(rule.states[key].label),
  }));
  if (position && !rule.states[position]) {
    options.push({
      value: position,
      label: toTitleCase(position.replace(/_/g, " ")),
    });
  }
  if (!rule.starting_state) {
    options.push({
      value: NO_POSITION,
      label: outOfCombatLabel,
      resting: true,
    });
  }
  return options;
}
