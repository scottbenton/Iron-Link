import { PropsWithChildren } from "react";
import { useTranslation } from "react-i18next";

import { Progress } from "ui/components/Progress";
import { WarningCircleIcon } from "ui/icons";
import { EmptyState } from "ui/layout";

import {
  useGameCharacter,
  useGameCharactersStore,
} from "stores/gameCharacters.store";

/**
 * The character sheet's loading and error states. The page shows these
 * around the whole sheet; when the sheet's blocks sit in different columns,
 * each block shows the state for its own content.
 */
export function CharacterSheetGate(props: PropsWithChildren) {
  const hasCharacter = useGameCharacter((character) => !!character);
  const error = useGameCharactersStore((state) => state.error);
  const { t } = useTranslation();

  if (!hasCharacter && !error) {
    return <Progress />;
  }

  if (error) {
    return (
      <EmptyState
        icon={<WarningCircleIcon />}
        message={t(
          "character.error-loading-character",
          "Error loading character",
        )}
      />
    );
  }

  return <>{props.children}</>;
}
