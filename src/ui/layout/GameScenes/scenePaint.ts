const accent = "var(--colors-scheme-dark-solid)";

const tint = (percent: number, gray: string) =>
  `color-mix(in oklab, ${accent} ${percent}%, var(--colors-gray-${gray}))`;

/**
 * The game scenes' colours. Each scene is a night, the same in light and
 * dark mode, in flat greys tinted with one colour scheme's accent. A card
 * sets the scheme on its scene, so each game has a colour of its own; with
 * none set, the scene wears the page's.
 */
export const scenePaint = {
  night: tint(8, "950"),
  sky: tint(18, "900"),
  shade: tint(16, "800"),
  haze: tint(20, "700"),
  stone: tint(14, "500"),
  lit: "var(--colors-gray-300)",
  pale: "var(--colors-gray-200)",
  accent,
  glow: "var(--colors-scheme-dark-fg)",
};

/** Every scene is drawn to this frame and cropped to fit its card. */
export const SCENE_VIEW_BOX = "0 0 320 160";
export const SCENE_WIDTH = 320;
export const SCENE_HEIGHT = 160;
