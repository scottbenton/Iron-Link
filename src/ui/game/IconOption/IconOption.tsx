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
    "&:hover:not([aria-checked=true])": { background: "overlay.hover" },
  },
  "&[aria-checked=true]": {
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
  /** Identifies the option to its group, as `data-value`. */
  value: string;
  selected: boolean;
  /** 0 for the group's one Tab stop, -1 for the rest. */
  tabIndex: number;
  onClick: () => void;
  className?: string;
}

/**
 * One icon in an icon picker's grid, a radio drawn in the chosen colour. It
 * fills its grid cell; lay a set out with an auto-fill grid inside an
 * element with `role="radiogroup"`, which owns the arrow keys and gives one
 * option `tabIndex` 0.
 */
export function IconOption(props: IconOptionProps) {
  const {
    label,
    children,
    color = "grey",
    value,
    selected,
    tabIndex,
    onClick,
    className,
  } = props;
  return (
    <Tooltip title={label}>
      <button
        type="button"
        role="radio"
        aria-label={label}
        aria-checked={selected}
        tabIndex={tabIndex}
        data-value={value}
        data-icon-color={color}
        onClick={onClick}
        className={cx(optionStyles, iconColorStyles({ color }), className)}
      >
        {children}
      </button>
    </Tooltip>
  );
}
