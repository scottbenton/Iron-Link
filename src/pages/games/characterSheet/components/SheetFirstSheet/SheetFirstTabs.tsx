import { useTranslation } from "react-i18next";

import { ErrorBoundary } from "components/ErrorBoundary";

import {
  SectionTab,
  SectionTabList,
  SectionTabWell,
  Tabs,
} from "ui/components/Tabs";
import { Grid, Stack } from "ui/primitives";

import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

import { AssetsSection } from "../AssetsSection";
import { ExperienceSection } from "../CharacterSection/ExperienceSection";
import { ImpactsSection } from "../CharacterSection/ImpactsSection";
import { LegacyTracks } from "../CharacterSection/LegacyTracks";
import { NotesSection } from "../NotesSection";
import { TracksSection } from "../TracksSection";
import { SheetFirstTabPanel } from "./SheetFirstTabPanel";
import { useSheetFirstTabs } from "./useSheetFirstTabs";

/**
 * The rest of the sheet behind tabs, the notes last, in one card most of the
 * screen tall. Each panel scrolls under the tabs, so marking a track never
 * moves the reader's place in a note; the page scrolls the band above away
 * to show all of the card.
 */
export function SheetFirstTabs() {
  const { t } = useTranslation();
  const tabs = useSheetFirstTabs();
  const tab = useGamePageLayoutStore((state) => state.sheetFirstTab);
  const setTab = useGamePageLayoutStore((state) => state.setSheetFirstTab);

  return (
    <Tabs
      value={tab}
      onValueChange={(next) => setTab(next as typeof tab)}
      css={{
        flex: "1 0 auto",
        height: "75lvh",
        minHeight: "28rem",
        display: "flex",
        flexDirection: "column",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: "border.default",
        borderRadius: "lg",
        background: "bg.surface",
        overflow: "hidden",
      }}
    >
      <SectionTabWell align="start">
        <SectionTabList
          aria-label={t("character.sheet-first.sections", "Sheet Sections")}
          align="start"
        >
          {tabs.map((section) => (
            <SectionTab key={section.id} value={section.id}>
              {section.title}
            </SectionTab>
          ))}
        </SectionTabList>
      </SectionTabWell>
      <SheetFirstTabPanel value="assets">
        <AssetsSection />
      </SheetFirstTabPanel>
      <SheetFirstTabPanel value="tracks">
        <TracksSection />
      </SheetFirstTabPanel>
      <SheetFirstTabPanel value="legacy">
        <Grid
          gap="5"
          alignItems="start"
          gridTemplateColumns="repeat(auto-fit, minmax(min(100%, 320px), 1fr))"
        >
          <ImpactsSection />
          <Stack gap="6">
            <LegacyTracks />
            <ExperienceSection />
          </Stack>
        </Grid>
      </SheetFirstTabPanel>
      <SheetFirstTabPanel value="notes" fill>
        <ErrorBoundary>
          <NotesSection />
        </ErrorBoundary>
      </SheetFirstTabPanel>
    </Tabs>
  );
}
