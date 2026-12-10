import { useTranslation } from "react-i18next";

import {
  ColumnTabPanel,
  ColumnTabs,
  useGameOverviewSections,
} from "pages/games/gamePageLayout/columns";
import { useIsSheetFirst } from "pages/games/gamePageLayout/hooks/useIsSheetFirst";

import {
  PageCategory,
  useSendPageViewEvent,
} from "hooks/useSendPageViewEvents";

import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

import { AssetsSection } from "../characterSheet/components/AssetsSection";
import { TracksSection } from "../characterSheet/components/TracksSection";
import { CharactersAndUsersTab } from "./CharactersAndUsersTab";
import { GameOverviewHeader } from "./GameOverviewHeader";
import { SheetFirstOverview } from "./SheetFirstOverview";

// The game overview on the phone page, or the page itself in the Sheet First
// layout. Notes First from 600px builds the overview's column from the block
// layout instead.
export default function GameOverviewSheet() {
  const { t } = useTranslation();
  useSendPageViewEvent(PageCategory.GameOverview);

  const sections = useGameOverviewSections();
  const section = useGamePageLayoutStore((state) => state.overviewSection);
  const setSection = useGamePageLayoutStore(
    (state) => state.setOverviewSection,
  );
  const sheetFirst = useIsSheetFirst();

  if (sheetFirst) return <SheetFirstOverview />;

  return (
    <ColumnTabs
      label={t("game.overview-sidebar.sections", "Game Overview Sections")}
      sections={sections}
      value={section}
      onValueChange={setSection}
    >
      <ColumnTabPanel value="characters">
        <GameOverviewHeader />
        <CharactersAndUsersTab />
      </ColumnTabPanel>
      <ColumnTabPanel value="assets">
        <AssetsSection />
      </ColumnTabPanel>
      <ColumnTabPanel value="tracks">
        <TracksSection />
      </ColumnTabPanel>
    </ColumnTabs>
  );
}
