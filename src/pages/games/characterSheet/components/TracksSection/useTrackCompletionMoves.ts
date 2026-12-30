import { useMemo } from "react";

import type { TrackMove } from "ui/game/TracksPanel";

import { useDataswornTreeStore } from "stores/dataswornTree.store";

/**
 * The moves that finish each type of track, such as Fulfill Your Vow, by the
 * type's key: the progress moves that roll it. When an expansion has its own
 * version of a move under the same name, only the expansion's is offered.
 */
export function useTrackCompletionMoves() {
  const moveCategoryMap = useDataswornTreeStore(
    (store) => store.moves.moveCategoryMap,
  );

  return useMemo(() => {
    const movesByType: Record<string, Record<string, TrackMove>> = {};
    // Categories come in package order, an expansion after what it builds on.
    Object.values(moveCategoryMap).forEach((category) => {
      Object.values(category.contents).forEach((move) => {
        if (move.roll_type !== "progress_roll" || !move.track_type) return;
        (movesByType[move.track_type] ??= {})[move.name] = {
          id: move._id,
          name: move.name,
        };
      });
    });
    return Object.fromEntries(
      Object.entries(movesByType).map(([type, moves]) => [
        type,
        Object.values(moves),
      ]),
    );
  }, [moveCategoryMap]);
}
