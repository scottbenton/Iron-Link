import { cva } from "styled-system/css";

/** The colours a category or entry icon can wear. */
export const iconColors = [
  "pink",
  "red",
  "orange",
  "yellow",
  "green",
  "blue",
  "purple",
  "white",
  "grey",
  "brown",
] as const;

export type IconColor = (typeof iconColors)[number];

/**
 * Each colour as a shade readable on its background: darker on light,
 * lighter on dark. "white" is the high-contrast default (dark on light) and
 * grey a muted mid-tone, so the two stay distinguishable in both modes.
 */
export const iconColorStyles = cva({
  variants: {
    color: {
      pink: { color: "#ad1457", _dark: { color: "#f48fb1" } },
      red: { color: "#c62828", _dark: { color: "#ef9a9a" } },
      orange: { color: "#ef6c00", _dark: { color: "#ffcc80" } },
      yellow: { color: "#f9a825", _dark: { color: "#fff59d" } },
      green: { color: "#2e7d32", _dark: { color: "#a5d6a7" } },
      blue: { color: "#1565c0", _dark: { color: "#90caf9" } },
      purple: { color: "#6a1b9a", _dark: { color: "#ce93d8" } },
      brown: { color: "#4e342e", _dark: { color: "#bcaaa4" } },
      white: { color: "#212121", _dark: { color: "#fafafa" } },
      grey: { color: "#757575", _dark: { color: "#bdbdbd" } },
    },
  },
  defaultVariants: { color: "grey" },
});
