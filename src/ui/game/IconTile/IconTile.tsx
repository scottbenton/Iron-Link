import { ReactNode } from "react";

import { CssProp, withCssProp } from "ui/styles/cssProp";

import { cva, cx } from "styled-system/css";

import { IconColor, iconColorStyles } from "./iconColorStyles";
import { IconTileSize } from "./iconTileSizes";

const tileStyles = cva({
  base: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flex: "none",
    borderRadius: "md",
  },
  variants: {
    size: {
      xs: { width: "24px", height: "24px" },
      sm: { width: "30px", height: "30px", background: "overlay.hover" },
      md: { width: "48px", height: "48px", background: "overlay.hover" },
      lg: { width: "72px", height: "72px", background: "overlay.hover" },
    },
  },
  defaultVariants: { size: "sm" },
});

export interface IconTileProps extends CssProp {
  /** The glyph, drawn in `currentColor` at `iconTileGlyphSizes[size]`. */
  children: ReactNode;
  color?: IconColor;
  /** `xs` is the bare glyph for inline use; larger sizes sit on a tinted tile. */
  size?: IconTileSize;
  className?: string;
}

/** A category or entry icon in its colour. Decorative: name it in text nearby. */
export function IconTile(props: IconTileProps) {
  const {
    children,
    color = "grey",
    size = "sm",
    className,
  } = withCssProp(props);
  return (
    <span
      aria-hidden="true"
      data-icon-color={color}
      className={cx(
        tileStyles({ size }),
        iconColorStyles({ color }),
        className,
      )}
    >
      {children}
    </span>
  );
}
