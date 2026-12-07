import { css } from "styled-system/css";

export const sketchFrameStyles = css({
  boxSizing: "border-box",
  display: "flex",
  gap: "1",
  height: "6.5rem",
  marginBlockStart: "2",
  padding: "1",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "border.default",
  borderRadius: "md",
  background: "bg.muted",
});

export const sketchRailStyles = css({
  flex: "0 0 0.5rem",
  borderRadius: "sm",
  background: "border.subtle",
});

export const sketchColumnStyles = css({
  boxSizing: "border-box",
  display: "flex",
  flexDirection: "column",
  gap: "1",
  minWidth: 0,
  padding: "1",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "border.subtle",
  borderRadius: "sm",
  background: "bg.surface",
  "&[data-size=narrow]": { flex: "1 1 0" },
  "&[data-size=wide]": { flex: "2.4 1 0" },
  // The column a layout is built around.
  "&[data-main]": {
    borderColor: "accent.solid",
  },
});

export const sketchLabelStyles = css({
  overflow: "hidden",
  color: "fg.muted",
  fontSize: "xs",
  lineHeight: "1.2",
  whiteSpace: "nowrap",
  textOverflow: "ellipsis",
  "[data-main] > &": { color: "fg.default", fontWeight: "semibold" },
});

export const sketchTabsStyles = css({
  display: "flex",
  gap: "0.5",
});

export const sketchTabStyles = css({
  flex: "0 1 1.25rem",
  minWidth: 0,
  height: "1",
  borderRadius: "full",
  background: "border.default",
  "&[data-current]": { background: "accent.solid" },
});

export const sketchLineStyles = css({
  height: "1",
  borderRadius: "full",
  background: "border.subtle",
  "&[data-length=short]": { width: "60%" },
});
