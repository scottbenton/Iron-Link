import { useTranslation } from "react-i18next";

import { MoveTree } from "components/datasworn/MoveTree";
import { OracleTree } from "components/datasworn/OracleTree";

import {
  ColumnTabPanel,
  ColumnTabs,
  useOpenReferenceBlock,
  useReferenceSections,
} from "pages/games/gamePageLayout/columns";
import { useGameLogUnreadCount } from "pages/games/gamePageLayout/hooks/useGameLogUnreadCount";
import { useSheetFirstGameLogInTabs } from "pages/games/gamePageLayout/hooks/useSheetFirstGameLogInTabs";

import { useSecondScreenFeature } from "hooks/advancedFeatures/useSecondScreenFeature";

import { GameLog } from "./GameLog";
import { SecondScreenSectionSettings } from "./SecondScreenSection";

// The reference column: Moves, Oracles, the Game Log (unless Sheet First
// keeps it in the sheet's tabs) and, with the second screen on, its settings.
export function ReferenceSidebarContents() {
  const { t } = useTranslation();

  const [currentTab, setCurrentTab] = useOpenReferenceBlock();
  const gameLogUnread = useGameLogUnreadCount();
  const gameLogInTabs = useSheetFirstGameLogInTabs();

  const secondScreenToggleIsActive = useSecondScreenFeature();
  const sections = useReferenceSections().map((section) =>
    section.id === "game-log" ? { ...section, unread: gameLogUnread } : section,
  );

  return (
    <ColumnTabs
      label={t("character.reference-sidebar-sections", "Reference Sections")}
      sections={sections}
      value={currentTab}
      onValueChange={setCurrentTab}
      fill
    >
      <ColumnTabPanel value="moves" fill flush>
        <MoveTree />
      </ColumnTabPanel>
      <ColumnTabPanel value="oracles" fill flush>
        <OracleTree />
      </ColumnTabPanel>
      {!gameLogInTabs && (
        <ColumnTabPanel value="game-log" fill flush>
          <GameLog open={currentTab === "game-log"} />
        </ColumnTabPanel>
      )}
      {secondScreenToggleIsActive && (
        <ColumnTabPanel value="second-screen" fill flush>
          <SecondScreenSectionSettings />
        </ColumnTabPanel>
      )}
    </ColumnTabs>
  );
}
