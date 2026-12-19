import type { GeneratedPlanet } from "lib/pixelArt/pixelArtSettings";

export enum IconColors {
  Pink = "pink",
  Red = "red",
  Orange = "orange",
  Yellow = "yellow",
  Green = "green",
  Blue = "blue",
  Purple = "purple",
  White = "white",
  Grey = "grey",
  Brown = "brown",
}

export interface IconDefinition {
  key: string | null;
  color: IconColors | null;
  // A world entry's generated pixel-art planet, saved with a null key so
  // anything that does not read it shows the inherited icon. Stored data is
  // untrusted: read it through parseGeneratedPlanet.
  generated?: GeneratedPlanet;
}

export interface RequiredIconDefinition {
  key: string;
  color: IconColors;
  // A map icon's generated pixel-art planet, drawn in place of the glyph;
  // the glyph is what anything that does not read it shows. Stored data is
  // untrusted: read it through parseGeneratedPlanet.
  generated?: GeneratedPlanet;
}
