import { Suspense, lazy } from "react";

import type { WorldMapSpaceCanvasProps } from "./WorldMapSpaceCanvas";

const WorldMapSpaceCanvas = lazy(() => import("./WorldMapSpaceCanvas"));

// Generated space behind a map. The generator loads only for maps that use
// it; until then the map's plain ground shows.
export function WorldMapSpaceLayer(props: WorldMapSpaceCanvasProps) {
  return (
    <Suspense fallback={null}>
      <WorldMapSpaceCanvas {...props} />
    </Suspense>
  );
}
