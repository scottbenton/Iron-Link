import { ReactNode } from "react";

import { Tooltip } from "ui/components/Tooltip";
import { ImageSquareIcon } from "ui/icons";
import { CssProp, withCssProp } from "ui/styles/cssProp";
import { focusRing } from "ui/styles/focus";

import { cva, cx } from "styled-system/css";

const tileStyles = cva({
  base: {
    boxSizing: "border-box",
    appearance: "none",
    display: "inline-grid",
    placeItems: "center",
    flex: "none",
    width: "72px",
    height: "72px",
    margin: 0,
    padding: 0,
    overflow: "hidden",
    borderRadius: "md",
    borderWidth: "1px",
    borderColor: "border.default",
    background: "transparent",
    color: "fg.muted",
    cursor: "pointer",
    outline: "none",
    transitionProperty: "border-color",
    transitionDuration: "fast",
    "& > svg": { width: "24px", height: "24px" },
    _hover: { borderColor: "fg.default" },
    _focusVisible: { ...focusRing.outset, borderColor: "fg.default" },
    _disabled: {
      cursor: "not-allowed",
      color: "fg.disabled",
      borderColor: "border.default",
    },
  },
  variants: {
    empty: {
      true: { borderStyle: "dashed" },
      false: { borderStyle: "solid" },
    },
  },
});

export interface IconTileButtonProps extends CssProp {
  /** The accessible name: what pressing it does. */
  label: string;
  /** The tooltip, when it should say more than `label` (the icon's name). */
  tooltip?: string;
  /** The current icon, usually a `lg` IconTile. Empty shows a dashed tile. */
  children?: ReactNode;
  disabled?: boolean;
  onClick: () => void;
  className?: string;
}

/** A square tile showing an icon, which opens a picker to change it. */
export function IconTileButton(props: IconTileButtonProps) {
  const { label, tooltip, children, disabled, onClick, className } =
    withCssProp(props);
  const empty = !children;
  return (
    <Tooltip title={tooltip ?? label}>
      <button
        type="button"
        aria-label={label}
        disabled={disabled}
        onClick={onClick}
        className={cx(tileStyles({ empty }), className)}
      >
        {children ?? <ImageSquareIcon aria-hidden focusable={false} />}
      </button>
    </Tooltip>
  );
}
