import { useTranslation } from "react-i18next";

import { Progress } from "ui/components/Progress";
import { WarningCircleIcon } from "ui/icons";
import { EmptyState } from "ui/layout";

import { useIsSheetFirst } from "pages/games/gamePageLayout/hooks/useIsSheetFirst";

import {
  PageCategory,
  useSendPageViewEvent,
} from "hooks/useSendPageViewEvents";

import {
  useGameCharacter,
  useGameCharactersStore,
} from "stores/gameCharacters.store";

import { CharacterSidebarContents } from "./components/CharacterSidebarContents";
import { SheetFirstSheet } from "./components/SheetFirstSheet";

export default function CharacterSheetPage() {
  useSendPageViewEvent(PageCategory.GameCharacterSheet);

  const hasCharacter = useGameCharacter((character) => !!character);
  const error = useGameCharactersStore((state) => state.error);
  const sheetFirst = useIsSheetFirst();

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

  // Sheet First, the sheet is the page's main column; otherwise it is the
  // character column beside the notes.
  return sheetFirst ? <SheetFirstSheet /> : <CharacterSidebarContents />;
}
