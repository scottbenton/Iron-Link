import { Datasworn } from "@datasworn-community/core";

import { RollResult } from "repositories/shared.types";

/** The move's text for the outcome rolled, such as its Weak Hit paragraph. */
export function getMoveOutcomeText(
  move: Datasworn.AnyMove | undefined,
  result: RollResult,
): string | undefined {
  if (!move || move.roll_type === "no_roll") return undefined;
  switch (result) {
    case RollResult.StrongHit:
      return move.outcomes.strong_hit.text;
    case RollResult.WeakHit:
      return move.outcomes.weak_hit.text;
    case RollResult.Miss:
      return move.outcomes.miss.text;
    default:
      return undefined;
  }
}
