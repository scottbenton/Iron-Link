import { StatGrid, StatGridProps } from "ui/game/StatCard";
import { capitalize } from "ui/game/shared";

import { useRollStatAndAddToLog } from "pages/games/hooks/useRollStatAndAddToLog.ts";

import { useStatRules } from "stores/dataswornTree.store.ts";
import { useGameCharacter } from "stores/gameCharacters.store.ts";

import { DEFAULT_MOMENTUM } from "../../../../../data/constants.ts";
import { useCanEditCharacter } from "../../hooks/useCanEditCharacter.ts";

export interface CharacterStatGridProps {
  /** Names the list for screen readers. */
  label: string;
  variant?: StatGridProps["variant"];
}

// The character's stats as cards, each rolling into the game log for
// someone who can edit the character.
export function CharacterStatGrid(props: CharacterStatGridProps) {
  const { label, variant } = props;
  const canEditCharacter = useCanEditCharacter();

  const stats = useGameCharacter((character) => character?.stats ?? {});
  const adds = useGameCharacter((character) => character?.adds ?? 0);
  const momentum = useGameCharacter(
    (character) => character?.momentum ?? DEFAULT_MOMENTUM,
  );

  const statRules = useStatRules();
  const rollStat = useRollStatAndAddToLog();

  return (
    <StatGrid
      label={label}
      variant={variant}
      stats={Object.entries(statRules).map(([key, rule]) => ({
        key,
        name: capitalize(rule.label),
        value: stats[key] ?? 0,
      }))}
      adds={adds}
      onRoll={
        canEditCharacter
          ? (stat) =>
              rollStat({
                statId: stat.key,
                statLabel: statRules[stat.key].label,
                statModifier: stats[stat.key] ?? 0,
                adds,
                momentum,
              }).action
          : undefined
      }
    />
  );
}
