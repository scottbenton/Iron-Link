import { useIsSheetFirst } from "pages/games/gamePageLayout/hooks/useIsSheetFirst";

import {
  PageCategory,
  useSendPageViewEvent,
} from "hooks/useSendPageViewEvents";

import { CharacterSheetGate } from "./CharacterSheetGate";
import { CharacterSidebarContents } from "./components/CharacterSidebarContents";
import { SheetFirstSheet } from "./components/SheetFirstSheet";

export default function CharacterSheetPage() {
  useSendPageViewEvent(PageCategory.GameCharacterSheet);

  const sheetFirst = useIsSheetFirst();

  // Sheet First, the sheet is the page's main column; otherwise this is the
  // phone page's character section. Notes First from 600px builds the
  // character's column from the block layout instead.
  return (
    <CharacterSheetGate>
      {sheetFirst ? <SheetFirstSheet /> : <CharacterSidebarContents />}
    </CharacterSheetGate>
  );
}
