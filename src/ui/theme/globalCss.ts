import { schemeScopeCss } from "./tokens";

const TURNS = "[data-turns-with-color-mode]";

/**
 * Global rules on top of Panda's reset (preflight). Kept small on purpose:
 * components set what they need, so this covers only the page itself and
 * the reset's own fallbacks. Written HTML (notes, log messages) gets the
 * browser's look back from `flowContentStyles` (ui/styles/flowContent).
 */
export const globalCss = {
  // The reset reads these for the page and code fonts.
  // Allo's roundness, 0 (sharp) to 100 (round), default 50, is set on the
  // root so every element using the body font inherits it; fonts without
  // the axis ignore it. Set it again on anything that sets its own
  // font-variation-settings, which replaces this rather than adding to it.
  ":root": {
    "--global-font-body": "token(fonts.body)",
    "--global-font-mono": "token(fonts.mono)",
    fontVariationSettings: '"ROND" 30',
    // Keeps a focused control or a jumped-to anchor clear of the phone's
    // sticky bars, whose heights they publish (layout/shared/barHeights).
    scrollPaddingTop: "var(--top-bar-height, 0px)",
    scrollPaddingBottom: "var(--bottom-nav-height, 0px)",
  },
  body: {
    color: "fg.default",
    background: "bg.canvas",
  },
  // Shows beside Safari's floating keyboard controls, below the page.
  "[data-text-editing] body": { background: "bg.surface" },
  "@media print": { body: { background: "white" } },
  // The reset makes these blocks. Icons and images were built to sit in
  // a line of text, so they stay inline; set display where one should not.
  "svg, img": { display: "inline", verticalAlign: "baseline" },
  ":root[data-lift=on]": { "--spacing-lift": "-1px" },
  "@media (prefers-reduced-motion: reduce)": {
    ":root:not([data-motion=full])": {
      "--spacing-lift": "0px",
      "--spacing-sink": "0px",
      "--durations-ring-spin": "0s",
    },
  },
  ":root[data-motion=reduced]": {
    "--spacing-lift": "0px",
    "--spacing-sink": "0px",
    "--durations-ring-spin": "0s",
  },
  // While the colour mode turns over (useColorTokenTransition) the tokens
  // do the moving, and a transition of an element's own on a colour it
  // takes from one would run against them: it starts for the new value,
  // turns back, then trails behind. So elements have none for that while,
  // except those whose own transitions are the turn (the DayNightScene).
  [`:root[data-color-mode-turning] :not(${TURNS}, ${TURNS} *), :root[data-color-mode-turning] :not(${TURNS}, ${TURNS} *)::before, :root[data-color-mode-turning] :not(${TURNS}, ${TURNS} *)::after`]:
    { transition: "none !important" },
  // Popups and the shell carry this class, so they keep the library's face
  // wherever they are portalled.
  ".ui-root": {
    fontFamily: "body",
    color: "fg.default",
    WebkitFontSmoothing: "antialiased",
  },
  // The stat and roll ring's reveal angle, animated by the Draw reveal.
  "@property --ring-reveal": {
    syntax: '"<angle>"',
    inherits: "false",
    initialValue: "0deg",
  },
  ...schemeScopeCss,
};
