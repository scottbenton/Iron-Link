import { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router";

import { ErrorBoundary } from "components/ErrorBoundary";

import { UserIcon, UsersThreeIcon } from "ui/icons";
import { GameLayout, GameSidebar } from "ui/layout";

import { NotesSection } from "pages/games/characterSheet/components/NotesSection";

import {
  CharacterSheetSection,
  GameOverviewSection,
  useGamePageLayoutStore,
} from "stores/gamePageLayout.store";

import {
  useCharacterSheetSections,
  useGameOverviewSections,
  useReferencePanel,
} from "../columns";
import { OVERVIEW_ID } from "../hooks/useGameKeybinds";
import { GamePageTier } from "../hooks/useGamePageTier";

export interface GameColumnsProps {
  tier: Exclude<GamePageTier, "phone">;
  /** A character's page, rather than the game's overview. */
  onCharacter: boolean;
  tabs: ReactNode;
  banner?: ReactNode;
  /**
   * Put the reference before the notes and the sheet (or overview) after
   * them, as the Sheet First layout does on the game's overview.
   */
  referenceFirst?: boolean;
}

/**
 * The game page from 600px: the page tabs over the sheet (or the game's
 * overview), the notes and the reference. Each sidebar's width and
 * collapsed state is kept per device.
 */
export function GameColumns(props: GameColumnsProps) {
  const { tier, onCharacter, tabs, banner, referenceFirst } = props;
  const { t } = useTranslation();

  const characterSections = useCharacterSheetSections();
  const overviewSections = useGameOverviewSections();
  const referencePanel = useReferencePanel();

  const layout = useGamePageLayoutStore();

  const pinnable = tier !== "compact";

  const sheetSidebar: GameSidebar = {
    panels: [
      onCharacter
        ? {
            id: "sheet",
            title: t("character.character-sidebar.header", "Character"),
            icon: <UserIcon />,
            headingId: OVERVIEW_ID,
            sections: characterSections,
            activeSectionId: layout.characterSection,
            onActiveSectionChange: (id) =>
              layout.setCharacterSection(id as CharacterSheetSection),
            content: (
              <ErrorBoundary>
                <Outlet />
              </ErrorBoundary>
            ),
          }
        : {
            id: "sheet",
            title: t("game.overview-sidebar.header", "Game Overview"),
            icon: <UsersThreeIcon />,
            headingId: OVERVIEW_ID,
            sections: overviewSections,
            activeSectionId: layout.overviewSection,
            onActiveSectionChange: (id) =>
              layout.setOverviewSection(id as GameOverviewSection),
            content: (
              <ErrorBoundary>
                <Outlet />
              </ErrorBoundary>
            ),
          },
    ],
    width: layout.sheetWidth,
    onWidthChange: layout.setSheetWidth,
    collapsed: layout.sheetCollapsed,
    onCollapsedChange: layout.setSheetCollapsed,
    pinnable,
  };
  const referenceSidebar: GameSidebar = {
    panels: [referencePanel],
    width: layout.referenceWidth,
    onWidthChange: layout.setReferenceWidth,
    collapsed: layout.referenceCollapsed,
    onCollapsedChange: layout.setReferenceCollapsed,
    pinnable,
  };

  return (
    <GameLayout
      banner={banner}
      tabs={tabs}
      stackSidebars={tier !== "wide"}
      main={{
        id: "notes",
        title: t("game.notes", "Notes"),
        hideTitle: true,
        content: (
          <ErrorBoundary>
            <NotesSection />
          </ErrorBoundary>
        ),
      }}
      startSidebar={referenceFirst ? referenceSidebar : sheetSidebar}
      endSidebar={referenceFirst ? sheetSidebar : referenceSidebar}
    />
  );
}
