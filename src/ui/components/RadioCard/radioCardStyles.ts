import { focusRing } from "ui/styles/focus";
import { ledgeHeight, ledgeLayers } from "ui/styles/ledge";

import { css } from "styled-system/css";

// RadioCard's look, shared with ChoiceCard so the two look and move exactly
// alike. The selectable area carries `data-card-area`, whether it is a radio
// or a pressed button.

export const cardStyles = css({
  boxSizing: "border-box",
  position: "relative",
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
  borderWidth: "1px",
  borderStyle: "solid",
  borderRadius: "lg",
  ...ledgeLayers("token(radii.lg)"),
  "--ledge-face": "{colors.bg.surface}",
  "--ledge-border": "{colors.border.default}",
  "--ledge-edge": "{colors.border.edge}",
  color: "fg.default",
  transform: "translateY(0)",
  transitionProperty: "transform",
  transitionDuration: "fast",
  transitionTimingFunction: "out",
  _hoverable: {
    "&:hover:not([data-checked], [data-disabled])": {
      "--ledge-face": "{colors.bg.muted}",
      "--ledge-border": "{colors.border.control}",
    },
  },
  // Pressing the card sinks it onto its ledge, like a button.
  "&:has(> [data-card-area]:active):not([data-disabled])": {
    "--ledge-height": ledgeHeight.sunk,
    transform: "translateY(var(--spacing-sink))",
    transitionDuration: "instant",
  },
  "&:has(> [data-card-area]:focus-visible)": focusRing.outset,
  // Chosen: accent border thickened to 2px by an inset ring, so the border
  // width (and the layout) never changes.
  "&[data-checked]": {
    "--ledge-face": "{colors.accent.soft}",
    "--ledge-border": "{colors.accent.solid}",
    "--ledge-edge": "{colors.accent.edge}",
    "--ledge-inset": "inset 0 0 0 1px {colors.accent.solid}",
  },
  "&[data-disabled]": {
    "--ledge-face": "{colors.bg.muted}",
    "--ledge-border": "{colors.border.subtle}",
    "--ledge-edge": "transparent",
    color: "fg.subtle",
  },
});

export const areaStyles = css({
  boxSizing: "border-box",
  display: "flex",
  flexDirection: "column",
  gap: "1",
  flex: "1 1 auto",
  padding: "4",
  borderRadius: "inherit",
  cursor: "pointer",
  outline: "none",
  textAlign: "start",
  WebkitTapHighlightColor: "transparent",
  "&[data-disabled]": { cursor: "not-allowed" },
  "&[data-readonly]": { cursor: "default" },
  "[data-size=sm] > &": { padding: "3" },
});

export const headStyles = css({
  display: "flex",
  alignItems: "flex-start",
  gap: "2",
});

export const titleRowStyles = css({
  display: "flex",
  alignItems: "center",
  gap: "3",
  flex: "1 1 auto",
  minWidth: 0,
});

export const iconStyles = css({
  display: "grid",
  placeItems: "center",
  flex: "none",
  width: "40px",
  height: "40px",
  borderRadius: "md",
  background: "bg.emphasized",
  color: "fg.default",
  "& > svg": { width: "22px", height: "22px" },
  "[data-checked] &": { background: "accent.solid", color: "accent.onSolid" },
  "[data-disabled] &": { background: "bg.emphasized", color: "fg.disabled" },
  // Unframed: the icon is a picture in its own right (a logo, a swatch).
  "&[data-frame=none]": {
    background: "transparent",
    "& > svg": { width: "100%", height: "100%" },
    "[data-checked] &": { background: "transparent" },
    "[data-disabled] &": { background: "transparent", opacity: 0.6 },
  },
});

export const titleStyles = css({
  margin: 0,
  fontFamily: "heading",
  fontWeight: "bold",
  fontSize: "lg",
  lineHeight: "tight",
  textTransform: "uppercase",
  letterSpacing: "0.02em",
  overflowWrap: "anywhere",
  "[data-size=sm] &": { fontSize: "md" },
});

/** The check's slot is always kept, so choosing a card never moves its text. */
export const checkStyles = css({
  display: "inline-flex",
  flex: "none",
  width: "24px",
  height: "24px",
  color: "accent.fg",
  opacity: 0,
  scale: "0.6",
  transitionProperty: "opacity, scale",
  transitionDuration: "fast",
  transitionTimingFunction: "in",
  "& > svg": { width: "icon.lg", height: "icon.lg" },
  "[data-checked] &": {
    opacity: 1,
    scale: "1",
    transitionDuration: "normal",
    transitionTimingFunction: "out",
  },
  _reducedMotion: { scale: "1!" },
});

export const descriptionStyles = css({
  margin: 0,
  fontSize: "sm",
  lineHeight: "normal",
  color: "fg.muted",
  "[data-disabled] &": { color: "fg.subtle" },
});

export const footerStyles = css({
  paddingInline: "4",
  paddingBottom: "4",
  marginTop: "-1",
});
