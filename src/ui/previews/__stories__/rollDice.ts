/**
 * Story-only dice for the preview stories. The app rolls through its own
 * services; this just makes the stories feel alive.
 */
import type { ActionRollData, RollOutcome } from "../../game/RollCard";

const d = (sides: number) => Math.floor(Math.random() * sides) + 1;

export function getOutcome(score: number, challenge: [number, number]) {
  const beaten = challenge.filter((die) => score > die).length;
  const outcomes: RollOutcome[] = ["miss", "weakHit", "strongHit"];
  return outcomes[beaten];
}

export function rollAction(
  statName: string,
  statValue: number,
  moveName?: string,
  /** The character's momentum: negative momentum can cancel the die. */
  momentum = 0,
): ActionRollData {
  const actionDie = d(6);
  // Negative momentum that matches the action die cancels it to 0.
  const cancelled = momentum < 0 && Math.abs(momentum) === actionDie;
  const actionScore = (cancelled ? 0 : actionDie) + statValue;
  const challengeDice: [number, number] = [d(10), d(10)];
  return {
    kind: "action",
    moveName,
    statName,
    statValue,
    actionDie,
    actionScore,
    challengeDice,
    outcome: getOutcome(Math.min(actionScore, 10), challengeDice),
    negativeMomentumCancelled: cancelled || undefined,
  };
}
