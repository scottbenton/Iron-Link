import { css, cx } from "styled-system/css";

import { IconColor, iconColorStyles } from "../IconTile";

const swatchStyles = css({
  display: "block",
  flex: "none",
  width: "18px",
  height: "18px",
  borderRadius: "full",
  background: "currentColor",
  boxShadow: "inset 0 0 0 1px token(colors.border.default)",
});

export interface IconColorSwatchProps {
  color: IconColor;
  className?: string;
}

/** A dot in an icon colour. Decorative: name the colour beside it or on its control. */
export function IconColorSwatch(props: IconColorSwatchProps) {
  const { color, className } = props;
  return (
    <span
      aria-hidden
      data-icon-color={color}
      className={cx(swatchStyles, iconColorStyles({ color }), className)}
    />
  );
}
