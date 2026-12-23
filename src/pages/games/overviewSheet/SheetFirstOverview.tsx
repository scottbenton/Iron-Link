import {
  SheetFirstPage,
  SheetFirstTabs,
} from "../characterSheet/components/SheetFirstSheet";
import { GameOverviewHeader } from "./GameOverviewHeader";

/**
 * The game's overview as the Sheet First game page's main column: the
 * game's name across the top, then the center tabs, by default its
 * characters, shared assets and tracks, and the notes, as a character's
 * sheet has them.
 */
export function SheetFirstOverview() {
  return (
    <SheetFirstPage band={<GameOverviewHeader />}>
      <SheetFirstTabs context="game" />
    </SheetFirstPage>
  );
}
