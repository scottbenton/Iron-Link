// Draws planet strips off the main thread, so a page of new planets never
// holds up the page. Answers each request with the strip as an ImageBitmap,
// or null where this worker has no WebGL2.
import { PlanetDrawState } from "./pixelPlanets";
import { drawPlanetStrip, planetStripSize } from "./planetStrip";

export interface PlanetSpriteRequest {
  id: number;
  state: PlanetDrawState;
}

export interface PlanetSpriteResponse {
  id: number;
  bitmap: ImageBitmap | null;
}

self.onmessage = async (event: MessageEvent<PlanetSpriteRequest>) => {
  const { id, state } = event.data;
  const { width, height, frames } = planetStripSize(state);
  let bitmap: ImageBitmap | null = null;
  try {
    const canvas = new OffscreenCanvas(width * frames, height);
    if (await drawPlanetStrip(state, canvas)) {
      bitmap = canvas.transferToImageBitmap();
    }
  } catch {
    bitmap = null;
  }
  const response: PlanetSpriteResponse = { id, bitmap };
  self.postMessage(response, { transfer: bitmap ? [bitmap] : [] });
};
