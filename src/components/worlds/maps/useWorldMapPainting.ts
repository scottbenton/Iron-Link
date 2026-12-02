import { useCallback, useRef } from "react";

import { readWorldMapCell, useWorldMapsStore } from "stores/worldMaps.store";

import { WorldMapCell } from "lib/worldMap/chunks";
import {
  Cell,
  PaintableGrid,
  SQUARE_SIZE,
  cellCenter,
  cellKey,
  cellLine,
  parseCellKey,
} from "lib/worldMap/grid";
import {
  PaintSettings,
  cutPathCorner,
  getBrushCells,
  getStrokeCells,
  getTapSettings,
  paintCells,
  paintPath,
} from "lib/worldMap/paint";

import { WorldMapPointerEvent } from "./WorldMapViewport";

// A square the pointer only clipped on its way to a diagonal neighbour, never
// coming this close to its centre (as a share of a square's width), is a
// corner the road cuts across rather than a turn the person drew.
const CORNER_CLIP_REACH = 0.3;

function distance(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// Turns pointer strokes into painted cells. Each move paints the line from
// the last cell, so a fast stroke leaves no gaps; the store shows the cells at
// once and saves them after a short pause. Clicking a path with the path tool
// (a stroke that never leaves the cell it started on) takes it away, while a
// stroke that starts on a path and moves on extends it. A road drawn at an
// angle across squares joins them corner to corner rather than in steps.
export function useWorldMapPainting(
  entryId: string,
  grid: PaintableGrid | "none",
  settings: PaintSettings,
) {
  const paint = useWorldMapsStore((store) => store.paint);
  const last = useRef<Cell | undefined>(undefined);
  // The path cell before the last one, and how near the pointer has come to
  // the last cell's centre, for cutting corners.
  const previous = useRef<Cell | undefined>(undefined);
  const nearestToCenter = useRef(Infinity);
  // Cells as they were before this stroke changed them.
  const strokeBefore = useRef(new Map<string, WorldMapCell | undefined>());
  // A stroke that started on a path, until it leaves that cell.
  const pathTap = useRef<{ cell: Cell; settings: PaintSettings } | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const onToolPointer = useCallback(
    (event: WorldMapPointerEvent) => {
      if (grid === "none" || !event.cell) return;
      const state = useWorldMapsStore.getState().maps[entryId];
      if (event.phase === "end" || event.phase === "cancel") {
        const tap = pathTap.current;
        pathTap.current = null;
        last.current = undefined;
        if (tap && state && event.phase === "end") {
          const changes = paintCells(
            [tap.cell],
            (cell) => readWorldMapCell(state, cell),
            tap.settings,
          );
          if (Object.keys(changes).length > 0) paint(entryId, changes);
        }
        return;
      }
      if (!state) return;
      const current = settingsRef.current;
      if (event.phase === "start") {
        const tap = getTapSettings(
          current,
          readWorldMapCell(state, event.cell),
        );
        pathTap.current =
          tap === current ? null : { cell: event.cell, settings: tap };
      } else if (
        pathTap.current &&
        cellKey(pathTap.current.cell) !== cellKey(event.cell)
      ) {
        pathTap.current = null;
      }
      const from = event.phase === "start" ? undefined : last.current;
      const read = (cell: Cell) => readWorldMapCell(state, cell);
      const readBefore = (cell: Cell) => {
        const key = cellKey(cell);
        return strokeBefore.current.has(key)
          ? strokeBefore.current.get(key)
          : read(cell);
      };
      if (!from) {
        previous.current = undefined;
        strokeBefore.current.clear();
      }
      const entered = !from || cellKey(from) !== cellKey(event.cell);
      const reach = distance(event.point, cellCenter(grid, event.cell));
      let changes: Record<string, WorldMapCell | null>;
      if (current.tool === "path") {
        // Paths link each cell to the next one drawn.
        const line = from ? cellLine(grid, from, event.cell) : [event.cell];
        const clipped =
          nearestToCenter.current > CORNER_CLIP_REACH * SQUARE_SIZE;
        const cut =
          from && previous.current && line.length === 2 && clipped
            ? cutPathCorner(
                grid,
                [previous.current, from, event.cell],
                read,
                readBefore,
              )
            : undefined;
        changes = cut ?? paintPath(grid, line, read);
        if (entered && !cut) previous.current = line.at(-2);
      } else {
        changes = paintCells(
          getStrokeCells(grid, from, event.cell, current),
          read,
          current,
        );
      }
      last.current = event.cell;
      nearestToCenter.current = entered
        ? reach
        : Math.min(nearestToCenter.current, reach);
      Object.keys(changes).forEach((key) => {
        if (!strokeBefore.current.has(key))
          strokeBefore.current.set(key, read(parseCellKey(key)));
      });
      if (Object.keys(changes).length > 0) paint(entryId, changes);
    },
    [entryId, grid, paint],
  );

  const getHighlight = useCallback(
    (cell: Cell) =>
      grid === "none"
        ? []
        : getBrushCells(
            grid,
            cell,
            settingsRef.current.tool === "path" ? 0 : settingsRef.current.size,
          ),
    [grid],
  );

  return { onToolPointer, getHighlight };
}
