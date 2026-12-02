import { useTranslation } from "react-i18next";

import { Progress } from "ui/components/Progress";
import { WarningCircleIcon } from "ui/icons";
import { EmptyState } from "ui/layout";

import {
  PageCategory,
  useSendPageViewEvent,
} from "hooks/useSendPageViewEvents";

import {
  useGameCharacter,
  useGameCharactersStore,
} from "stores/gameCharacters.store";

import { CharacterSidebarContents } from "./components/CharacterSidebarContents";

export default function CharacterSheetPage() {
  useSendPageViewEvent(PageCategory.GameCharacterSheet);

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

  return <CharacterSidebarContents />;
}
