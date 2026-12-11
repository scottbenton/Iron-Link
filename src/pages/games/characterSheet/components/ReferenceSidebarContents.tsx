import { useTranslation } from "react-i18next";

import { MoveTree } from "components/datasworn/MoveTree";
import { OracleTree } from "components/datasworn/OracleTree";

import {
  ColumnTabPanel,
  ColumnTabs,
  useOpenReferenceBlock,
  useReferenceSections,
} from "pages/games/gamePageLayout/columns";
import { useGamePermissions } from "pages/games/gamePageLayout/hooks/usePermissions";

import { useSecondScreenFeature } from "hooks/advancedFeatures/useSecondScreenFeature";

import { useAppState } from "stores/appState.store";

import { GameType } from "repositories/game.repository";

import { GameLog } from "./GameLog";
import { SecondScreenSectionSettings } from "./SecondScreenSection";

// The reference column: Moves, Oracles, the Game Log and, with the second
// screen on, its settings.
export function ReferenceSidebarContents() {
  const { t } = useTranslation();

  const [currentTab, setCurrentTab] = useOpenReferenceBlock();
  const { gameType } = useGamePermissions();
  const gameLogNotificationCount = useAppState(
    (state) => state.gameLogNotificationCount,
  );

  const secondScreenToggleIsActive = useSecondScreenFeature();
  const sections = useReferenceSections().map((section) =>
    section.id === "game-log" &&
    gameLogNotificationCount > 0 &&
    gameType !== GameType.Solo
      ? { ...section, unread: gameLogNotificationCount }
      : section,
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
      <ColumnTabPanel value="game-log" fill flush>
        <GameLog open={currentTab === "game-log"} />
      </ColumnTabPanel>
      {secondScreenToggleIsActive && (
        <ColumnTabPanel value="second-screen" fill flush>
          <SecondScreenSectionSettings />
        </ColumnTabPanel>
      )}
    </ColumnTabs>
  );
}
