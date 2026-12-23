import { useTranslation } from "react-i18next";

import { Checkbox } from "ui/components/Checkbox";
import { TextField } from "ui/components/TextField";
import { SectionHeading } from "ui/layout";
import { Stack } from "ui/primitives";

import { useCreateGameStore } from "stores/createGame.store";

import { GameType } from "repositories/game.repository";

export function GameDetails() {
  const { t } = useTranslation();

  const gameName = useCreateGameStore((store) => store.gameName);
  const setGameName = useCreateGameStore((store) => store.setGameName);
  const gameType = useCreateGameStore((store) => store.gameType);
  const creatorIsGuide = useCreateGameStore((store) => store.creatorIsGuide);
  const setCreatorIsGuide = useCreateGameStore(
    (store) => store.setCreatorIsGuide,
  );

  return (
    <Stack gap="4">
      <SectionHeading title={t("game.create.game-details", "Game Details")} />
      <TextField
        label={t("game.create.game-name", "Game Name")}
        value={gameName}
        onValueChange={setGameName}
        autoComplete="off"
        css={{ maxWidth: "400px" }}
      />
      {gameType === GameType.Guided && (
        <Checkbox
          label={t("game.create.creator-is-guide", "I'm the Guide")}
          description={t(
            "game.create.creator-is-guide-description",
            "Untick this if another player will guide. They can take the role once they join.",
          )}
          checked={creatorIsGuide}
          onCheckedChange={setCreatorIsGuide}
        />
      )}
    </Stack>
  );
}
