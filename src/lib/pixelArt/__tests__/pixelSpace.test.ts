import { describe, expect, it } from "vitest";

import { SPACE_PALETTE_IDS } from "../pixelArtSettings";
import { spaceBackdropPalette, spacePalette } from "../pixelSpace";

// Relative luminance, enough to compare lightness between colours.
const luminance = ([r, g, b]: number[]) =>
  [r, g, b]
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);

describe("spaceBackdropPalette", () => {
  it("keeps every palette's dust and nebula colours dark", () => {
    for (const palette of SPACE_PALETTE_IDS) {
      for (const colour of spaceBackdropPalette(spacePalette(palette))) {
        // OKLab lightness 0.42 is about 7.5% luminance.
        expect(luminance(colour)).toBeLessThan(0.08);
      }
    }
  });
});
