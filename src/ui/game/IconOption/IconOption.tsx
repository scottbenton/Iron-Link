import { ReactNode } from "react";

import { Tooltip } from "ui/components/Tooltip";
import { focusRing } from "ui/styles/focus";

import { css, cx } from "styled-system/css";

import { IconColor, iconColorStyles } from "../IconTile";

const optionStyles = css({
  boxSizing: "border-box",
  appearance: "none",
  display: "inline-grid",
  placeItems: "center",
  width: "100%",
  minHeight: "44px",
  margin: 0,
  padding: "1",
  border: 0,
  borderRadius: "md",
  background: "transparent",
  cursor: "pointer",
  outline: "none",
  WebkitTapHighlightColor: "transparent",
  transitionProperty: "background-color, box-shadow",
  transitionDuration: "fast",
  "& svg": { width: "24px", height: "24px" },
  _hoverable: {
    "&:hover:not([aria-pressed=true])": { background: "overlay.hover" },
  },
  "&[aria-pressed=true]": {
    background: "overlay.selected",
    boxShadow: "inset 0 0 0 1px token(colors.border.control)",
  },
  _focusVisible: focusRing.inset,
});

export interface IconOptionProps {
  /** The icon's name: its accessible name and tooltip. */
  label: string;
  /** The glyph, drawn in `color`. */
  children: ReactNode;
  color?: IconColor;
  selected: boolean;
  onClick: () => void;
  className?: string;
}

/**
 * One icon in an icon picker's grid, a toggle button drawn in the chosen
 * colour. It fills its grid cell; lay a set out with an auto-fill grid.
 */
export function IconOption(props: IconOptionProps) {
  const {
    label,
    children,
    color = "grey",
    selected,
    onClick,
    className,
  } = props;
  return (
    <Tooltip title={label}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={selected}
        data-icon-color={color}
        onClick={onClick}
        className={cx(optionStyles, iconColorStyles({ color }), className)}
      >
        {children}
      </button>
    </Tooltip>
  );
}
