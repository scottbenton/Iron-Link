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
    // One cell the size of the inside, so an icon tile as wide as the
    // button is centred and clipped evenly by the border.
    gridTemplateColumns: "100%",
    gridTemplateRows: "100%",
    placeItems: "center",
    flex: "none",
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
    size: {
      md: { width: "48px", height: "48px" },
      lg: { width: "72px", height: "72px" },
    },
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
  /** The current icon, an IconTile of the same size. Empty shows a dashed tile. */
  children?: ReactNode;
  /** `md` 48px, `lg` 72px (the default). */
  size?: "md" | "lg";
  /** "dialog" when pressing it opens one, as a picker does. */
  "aria-haspopup"?: "dialog";
  disabled?: boolean;
  onClick: () => void;
  className?: string;
}

/**
 * A square tile showing an icon, which opens a picker to change it, or a
 * portrait to view it full size.
 */
export function IconTileButton(props: IconTileButtonProps) {
  const {
    label,
    tooltip,
    children,
    size = "lg",
    "aria-haspopup": hasPopup,
    disabled,
    onClick,
    className,
  } = withCssProp(props);
  const empty = !children;
  return (
    <Tooltip title={tooltip ?? label}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup={hasPopup}
        disabled={disabled}
        onClick={onClick}
        className={cx(tileStyles({ size, empty }), className)}
      >
        {children ?? <ImageSquareIcon aria-hidden focusable={false} />}
      </button>
    </Tooltip>
  );
}
