import { useMomentumRule } from "stores/dataswornTree.store";
import { useGameCharacter } from "stores/gameCharacters.store";

/** The character's momentum, 0 where the rules have none. */
export function useCharacterMomentum(): number {
  const rule = useMomentumRule();
  const momentum = useGameCharacter((character) => character?.momentum);
  return rule ? (momentum ?? rule.starting_value) : 0;
}
