import { css } from "styled-system/css";

// A text-free picture of the game page: gray panels, tab strips and blocks
// standing in for the real controls.

export const sketchFrameStyles = css({
  boxSizing: "border-box",
  display: "flex",
  gap: "1",
  height: "9rem",
  marginBlockStart: "2",
  padding: "1",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "border.default",
  borderRadius: "md",
  background: "bg.muted",
});

export const sketchPanelStyles = css({
  boxSizing: "border-box",
  display: "flex",
  flexDirection: "column",
  flex: "1 1 0",
  minWidth: 0,
  overflow: "hidden",
  borderRadius: "sm",
  background: "bg.emphasized",
  // The panel a layout is built around.
  "&[data-main]": {
    flex: "2.3 1 0",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "border.default",
    background: "bg.surface",
  },
  // Inside the sheet column, which already takes the wide share.
  "&[data-fill]": { flex: "1 1 0" },
});

export const sketchStripStyles = css({
  display: "flex",
  flexShrink: 0,
  alignItems: "center",
  gap: "3px",
  padding: "1",
  borderBlockEndWidth: "1px",
  borderBlockEndStyle: "solid",
  borderBlockEndColor: "border.default",
  color: "fg.subtle",
  "[data-main] > &": { borderBlockEndColor: "border.subtle" },
});

export const sketchTabStyles = css({
  flex: "0 1 0.875rem",
  minWidth: 0,
  height: "5px",
  borderRadius: "full",
  background: "border.default",
  "&[data-current]": { background: "border.control" },
});

export const sketchBodyStyles = css({
  display: "flex",
  flexDirection: "column",
  flex: "1",
  gap: "1",
  minHeight: 0,
  padding: "1",
});

const block = { borderRadius: "xs", background: "border.default" } as const;

export const sketchStatsStyles = css({
  display: "grid",
  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
  gap: "3px",
  "& > *": { ...block, height: "12px" },
});

export const sketchRowsStyles = css({
  display: "flex",
  flexDirection: "column",
  gap: "3px",
  "& > *": { ...block, height: "7px" },
});

export const sketchFilterStyles = css({
  boxSizing: "border-box",
  flexShrink: 0,
  height: "8px",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "border.control",
  borderRadius: "xs",
});

export const sketchLineStyles = css({
  height: "3px",
  borderRadius: "full",
  background: "border.subtle",
  "&[data-length=short]": { width: "60%" },
  "&[data-heading]": {
    width: "45%",
    height: "5px",
    background: "border.default",
  },
});

export const sketchSheetStyles = css({
  display: "flex",
  flexDirection: "column",
  flex: "2.3 1 0",
  gap: "1",
  minWidth: 0,
});

export const sketchHeaderStyles = css({
  display: "flex",
  alignItems: "center",
  gap: "1",
});

export const sketchAvatarStyles = css({
  ...block,
  flexShrink: 0,
  width: "13px",
  height: "13px",
});

export const sketchNameStyles = css({
  display: "flex",
  flexDirection: "column",
  flex: "1",
  gap: "0.5",
  "& > *": { ...block, height: "4px", borderRadius: "full", width: "30%" },
  "& > *:last-child": { width: "18%" },
});

export const sketchStatRowStyles = css({
  display: "grid",
  // Five stats, then four wider meters.
  gridTemplateColumns: "repeat(5, minmax(0, 1fr)) repeat(4, minmax(0, 1.6fr))",
  gap: "0.5",
  "& > *": { ...block, height: "14px" },
});

export const sketchCardsStyles = css({
  display: "grid",
  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
  flex: "1",
  gap: "3px",
  "& > *": {
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "border.subtle",
    borderRadius: "xs",
  },
});
