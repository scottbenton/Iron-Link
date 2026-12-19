import { ErrorBoundary } from "components/ErrorBoundary";

import { useSheetFirstGameLogInTabs } from "pages/games/gamePageLayout/hooks/useSheetFirstGameLogInTabs";

import { GameLog } from "../GameLog";
import { SheetFirstTabPanel } from "./SheetFirstTabPanel";

export interface SheetFirstGameLogPanelProps {
  /** The Game Log's tab is the open one. */
  open: boolean;
}

/**
 * The Game Log's panel among the Sheet First tabs, while Sheet First keeps
 * the log there rather than in the reference.
 */
export function SheetFirstGameLogPanel(props: SheetFirstGameLogPanelProps) {
  const { open } = props;
  const inTabs = useSheetFirstGameLogInTabs();
  if (!inTabs) return null;
  return (
    <SheetFirstTabPanel value="game-log" fill>
      <ErrorBoundary>
        <GameLog open={open} />
      </ErrorBoundary>
    </SheetFirstTabPanel>
  );
}
