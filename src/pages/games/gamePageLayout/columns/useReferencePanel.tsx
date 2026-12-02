import { useTranslation } from "react-i18next";

import { ErrorBoundary } from "components/ErrorBoundary";

import { BookOpenIcon } from "ui/icons";
import { LayoutPanel } from "ui/layout";

import { ReferenceSidebarContents } from "pages/games/characterSheet/components/ReferenceSidebarContents";

import { ReferenceTabs, useAppState } from "stores/appState.store";

import { REFERENCE_ID } from "../hooks/useGameKeybinds";
import { useReferenceSections } from "./columnSections";

/** The reference column: moves, oracles, the game log and Second Screen. */
export function useReferencePanel(): LayoutPanel {
  const { t } = useTranslation();
  const sections = useReferenceSections();
  const section = useAppState((state) => state.currentReferenceTab);
  const setSection = useAppState((state) => state.setCurrentReferenceTab);

  return {
    id: "reference",
    title: t("game.reference", "Reference"),
    icon: <BookOpenIcon />,
    headingId: REFERENCE_ID,
    sections,
    activeSectionId: section,
    onActiveSectionChange: (id) => setSection(id as ReferenceTabs),
    content: (
      <ErrorBoundary>
        <ReferenceSidebarContents />
      </ErrorBoundary>
    ),
  };
}
