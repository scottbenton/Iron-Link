import { useState } from "react";

import { useAppState } from "stores/appState.store";
import { useGameLogStore } from "stores/gameLog.store";

import type { IGameLog } from "services/gameLog.service";

/**
 * The open game's own copy of a log, which follows changes such as burned
 * momentum: from the Game Log, or the recent roll cards for a roll its
 * filter leaves out. Once seen, the last copy stays when both let it go.
 */
export function useLiveLog(logId: string | undefined): IGameLog | undefined {
  const inLog = useGameLogStore((store) =>
    logId ? store.logs[logId] : undefined,
  );
  const inRollCards = useAppState((store) =>
    logId ? store.visibleRolls.find(({ id }) => id === logId)?.roll : undefined,
  );
  const live = inLog ?? inRollCards;
  const [seen, setSeen] = useState(live);
  if (live && live !== seen) setSeen(live);
  return live ?? (seen?.id === logId ? seen : undefined);
}
