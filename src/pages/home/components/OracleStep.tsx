import { useState } from "react";
import { useTranslation } from "react-i18next";

import { RollButton } from "ui/game/RollButton";
import { OracleRollData, RollCard } from "ui/game/RollCard";
import { Flex, Stack } from "ui/primitives";

import { getRoll } from "pages/games/hooks/useRollStatAndAddToLog";

import { actionOracle, themeOracle } from "./sample/ironswornOracles";
import { useAnnounceRoll } from "./sample/useAnnounceRoll";

/**
 * Ask the Oracle: Ironsworn's Action and Theme tables, the pair a solo
 * player reaches for most, rolled together from the copy that ships with
 * the page. The result card stays in place and its words change. It starts
 * on a fixed answer.
 */
export function OracleStep() {
  const { t } = useTranslation();
  const announceRoll = useAnnounceRoll();
  const [rolls, setRolls] = useState<[number, number]>([84, 94]);

  const getAnswer = (answerRolls: [number, number]): OracleRollData => ({
    kind: "oracle",
    oracleName: t("home.demo.oracle-name", "Action + Theme"),
    category: t("home.demo.oracle-category", "Oracles"),
    roll: answerRolls,
    result: [
      {
        label: t("home.demo.oracle-action", "Action"),
        text: actionOracle[answerRolls[0] - 1],
      },
      {
        label: t("home.demo.oracle-theme", "Theme"),
        text: themeOracle[answerRolls[1] - 1],
      },
    ],
  });

  return (
    <Stack gap="3" minWidth="0">
      <Flex>
        <RollButton
          onRoll={() => {
            const next: [number, number] = [getRoll(100), getRoll(100)];
            setRolls(next);
            announceRoll(getAnswer(next));
          }}
        >
          {t("home.demo.ask-the-oracle", "Ask the Oracle")}
        </RollButton>
      </Flex>
      <RollCard roll={getAnswer(rolls)} />
    </Stack>
  );
}
