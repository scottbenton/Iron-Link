import { useTranslation } from "react-i18next";

import { ErrorBoundary } from "components/ErrorBoundary";

import { useGameOverviewSections } from "pages/games/gamePageLayout/columns";

import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

import { AssetsSection } from "../characterSheet/components/AssetsSection";
import { NotesSection } from "../characterSheet/components/NotesSection";
import {
  SheetFirstGameLogPanel,
  SheetFirstPage,
  SheetFirstTabCard,
  SheetFirstTabPanel,
  useSheetFirstGameLogTab,
} from "../characterSheet/components/SheetFirstSheet";
import { TracksSection } from "../characterSheet/components/TracksSection";
import { CharactersAndUsersTab } from "./CharactersAndUsersTab";
import { GameOverviewHeader } from "./GameOverviewHeader";

/**
 * The game's overview as the Sheet First game page's main column: the
 * game's name across the top, then its characters, shared assets and
 * tracks, the Game Log when Sheet First keeps it here, and the notes behind
 * tabs, as a character's sheet has them.
 */
export function SheetFirstOverview() {
  const { t } = useTranslation();
  const sections = useGameOverviewSections();
  const gameLogTab = useSheetFirstGameLogTab();
  const tab = useGamePageLayoutStore((state) => state.sheetFirstOverviewTab);
  const setTab = useGamePageLayoutStore(
    (state) => state.setSheetFirstOverviewTab,
  );

  return (
    <SheetFirstPage band={<GameOverviewHeader />}>
      <SheetFirstTabCard
        label={t("game.overview-sidebar.sections", "Game Overview Sections")}
        tabs={[
          ...sections.map(({ id, title }) => ({ id, title })),
          ...(gameLogTab ? [gameLogTab] : []),
          { id: "notes" as const, title: t("game.notes", "Notes") },
        ]}
        value={tab}
        onValueChange={setTab}
      >
        <SheetFirstTabPanel value="characters">
          <CharactersAndUsersTab />
        </SheetFirstTabPanel>
        <SheetFirstTabPanel value="assets">
          <AssetsSection />
        </SheetFirstTabPanel>
        <SheetFirstTabPanel value="tracks">
          <TracksSection />
        </SheetFirstTabPanel>
        <SheetFirstGameLogPanel open={tab === "game-log"} />
        <SheetFirstTabPanel value="notes" fill>
          <ErrorBoundary>
            <NotesSection />
          </ErrorBoundary>
        </SheetFirstTabPanel>
      </SheetFirstTabCard>
    </SheetFirstPage>
  );
}
