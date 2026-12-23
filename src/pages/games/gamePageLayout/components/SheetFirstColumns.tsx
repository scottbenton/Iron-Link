import { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router";

import { ErrorBoundary } from "components/ErrorBoundary";

import { GameLayout } from "ui/layout";

import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

import { useReferencePanel } from "../columns";
import { OVERVIEW_ID } from "../hooks/useGameKeybinds";
import { GamePageTier } from "../hooks/useGamePageTier";

export interface SheetFirstColumnsProps {
  tier: Exclude<GamePageTier, "phone">;
  /** A character's page, rather than the game's overview. */
  onCharacter: boolean;
  tabs: ReactNode;
  /** A notice above the columns, such as the unknown rules packages alert. */
  banner?: ReactNode;
}

/**
 * The game page in the Sheet First layout, for players who play from the
 * sheet: the reference first, then the character sheet (or the game's
 * overview) as the main column, the notes its last tab. From 900px the reference can
 * stay open beside the sheet; below that it keeps to its rail and opens
 * over the sheet. Its width and collapsed state are the reference column's
 * in the Notes First layout.
 */
export function SheetFirstColumns(props: SheetFirstColumnsProps) {
  const { tier, onCharacter, tabs, banner } = props;
  const { t } = useTranslation();
  const referencePanel = useReferencePanel(onCharacter ? "character" : "game");
  const layout = useGamePageLayoutStore();

  return (
    <GameLayout
      tabs={tabs}
      banner={banner}
      main={{
        id: "sheet",
        title: onCharacter
          ? t("character.character-sidebar.header", "Character")
          : t("game.overview-sidebar.header", "Game Overview"),
        hideTitle: true,
        headingId: OVERVIEW_ID,
        content: (
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        ),
      }}
      startSidebar={{
        panels: [referencePanel],
        width: layout.referenceWidth,
        onWidthChange: layout.setReferenceWidth,
        collapsed: layout.referenceCollapsed,
        onCollapsedChange: layout.setReferenceCollapsed,
        pinnable: tier !== "compact",
        minWidth: 280,
        maxWidth: 440,
      }}
    />
  );
}
