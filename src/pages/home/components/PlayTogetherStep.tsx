import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Card } from "ui/components/Card";
import { CharacterPortrait } from "ui/game/CharacterPortrait";
import { GameLog } from "ui/game/GameLog";
import type { GameLogAuthor, GameLogEntry } from "ui/game/GameLog";

const author = (name: string, writtenBy: string, isYou = false) =>
  ({
    name,
    writtenBy,
    isYou,
    portrait: <CharacterPortrait name={name} size="sm" decorative />,
  }) satisfies GameLogAuthor;

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000);

/**
 * A shared game's log: what everyone at the table wrote and rolled, with a
 * working composer. A new message is the sample character's, and stays on
 * the page: nothing is sent.
 */
export function PlayTogetherStep(props: { characterName: string }) {
  const { characterName } = props;
  const { t } = useTranslation();

  const [entries, setEntries] = useState<GameLogEntry[]>(() => {
    const kaela = author(
      t("home.demo.kaela-name", "Kaela Stormwake"),
      t("home.demo.kaela-player", "Phoebe"),
    );
    const orrin = author(
      t("home.demo.orrin-name", "Orrin Thale"),
      t("home.demo.orrin-player", "Morgan"),
    );
    return [
      {
        id: "log-1",
        kind: "message",
        author: kaela,
        timestamp: minutesAgo(9),
        message: t(
          "home.demo.kaela-message",
          "We reach Hollowmere at dusk. The gate is barred.",
        ),
      },
      {
        id: "log-2",
        kind: "roll",
        author: kaela,
        timestamp: minutesAgo(8),
        roll: {
          kind: "action",
          moveName: t("home.demo.move-compel", "Compel"),
          statName: t("home.demo.stat-heart", "Heart"),
          statValue: 2,
          actionDie: 4,
          actionScore: 6,
          challengeDice: [3, 9],
          outcome: "weakHit",
        },
      },
      {
        id: "log-3",
        kind: "message",
        author: orrin,
        timestamp: minutesAgo(2),
        message: t(
          "home.demo.orrin-message",
          "They'll open it, but they want to know who sent us.",
        ),
      },
    ];
  });

  return (
    <Card padding="none" css={{ height: "420px", overflow: "hidden" }}>
      <GameLog
        entries={entries}
        onSend={(message) =>
          setEntries((current) => [
            ...current,
            {
              id: `log-${current.length + 1}`,
              kind: "message",
              author: author(characterName, t("home.demo.you", "You"), true),
              timestamp: new Date(),
              message,
            },
          ])
        }
      />
    </Card>
  );
}
