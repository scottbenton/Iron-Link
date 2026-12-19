import { useTranslation } from "react-i18next";

import { ErrorBoundary } from "components/ErrorBoundary";

import { Stack } from "ui/primitives";

import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

import { AssetsSection } from "../AssetsSection";
import { ExperienceSection } from "../CharacterSection/ExperienceSection";
import { ImpactsSection } from "../CharacterSection/ImpactsSection";
import { LegacyTracks } from "../CharacterSection/LegacyTracks";
import { NotesSection } from "../NotesSection";
import { TracksSection } from "../TracksSection";
import { SheetFirstGameLogPanel } from "./SheetFirstGameLogPanel";
import { SheetFirstTabCard } from "./SheetFirstTabCard";
import { SheetFirstTabPanel } from "./SheetFirstTabPanel";
import { useSheetFirstTabs } from "./useSheetFirstTabs";

/**
 * The rest of the character sheet behind tabs, the notes last, and the Game
 * Log before them when Sheet First keeps it here.
 */
export function SheetFirstTabs() {
  const { t } = useTranslation();
  const tabs = useSheetFirstTabs();
  const tab = useGamePageLayoutStore((state) => state.sheetFirstTab);
  const setTab = useGamePageLayoutStore((state) => state.setSheetFirstTab);

  return (
    <SheetFirstTabCard
      label={t("character.sheet-first.sections", "Sheet Sections")}
      tabs={tabs}
      value={tab}
      onValueChange={setTab}
    >
      <SheetFirstTabPanel value="assets">
        <AssetsSection />
      </SheetFirstTabPanel>
      <SheetFirstTabPanel value="tracks">
        <TracksSection />
      </SheetFirstTabPanel>
      <SheetFirstTabPanel value="legacy">
        <Stack gap="6">
          <LegacyTracks />
          <ExperienceSection />
          <ImpactsSection />
        </Stack>
      </SheetFirstTabPanel>
      <SheetFirstGameLogPanel open={tab === "game-log"} />
      <SheetFirstTabPanel value="notes" fill>
        <ErrorBoundary>
          <NotesSection />
        </ErrorBoundary>
      </SheetFirstTabPanel>
    </SheetFirstTabCard>
  );
}
