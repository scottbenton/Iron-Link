import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ProgressTrack } from "ui/game/ProgressTrack";
import { RollButton } from "ui/game/RollButton";
import { ProgressRollData, RollCard, getRollOutcome } from "ui/game/RollCard";
import { Stack } from "ui/primitives";

import { getRoll } from "pages/games/hooks/useRollStatAndAddToLog";

import { getProgressScore } from "lib/progressTrack.lib";

import { useAnnounceRoll } from "./sample/useAnnounceRoll";
import { SampleSheet } from "./sample/useSampleSheet";

/**
 * The sample character's vow. The track marks progress and rolls it:
 * Fulfill Your Vow sets the track's full boxes against the challenge dice,
 * and the result shows under the track. Nothing is saved or logged.
 */
export function VowStep(props: { sheet: SampleSheet }) {
  const { vow } = props.sheet;
  const { t } = useTranslation();
  const announceRoll = useAnnounceRoll();
  const [roll, setRoll] = useState<ProgressRollData>();

  const fulfill = t("home.demo.fulfill-your-vow", "Fulfill Your Vow");
  const rollProgress = () => {
    const progressScore = getProgressScore(vow.ticks);
    const challengeDice: [number, number] = [getRoll(10), getRoll(10)];
    const next: ProgressRollData = {
      kind: "progress",
      moveName: fulfill,
      trackName: vow.label,
      progressScore,
      challengeDice,
      outcome: getRollOutcome(progressScore, challengeDice),
    };
    setRoll(next);
    announceRoll(next);
  };

  return (
    <Stack gap="3" minWidth="0">
      <ProgressTrack
        label={vow.label}
        typeLabel={t("home.demo.vow-type", "Vow")}
        rank={vow.rank}
        description={vow.description}
        ticks={vow.ticks}
        onChange={vow.setTicks}
        actions={
          <RollButton size="sm" onRoll={rollProgress}>
            {fulfill}
          </RollButton>
        }
      />
      {roll && <RollCard roll={roll} />}
    </Stack>
  );
}
