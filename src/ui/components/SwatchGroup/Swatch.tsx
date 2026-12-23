import { Radio as BaseRadio } from "@base-ui/react/radio";
import { CSSProperties, Ref } from "react";

import { focusRing } from "ui/styles/focus";

import { css, cx } from "styled-system/css";

import { Tooltip } from "../Tooltip";

export interface SwatchProps<V = string> {
  /** What choosing this swatch sets the group to. */
  value: V;
  /** The colour's name: the radio's name and its tooltip. */
  label: string;
  /** Any CSS colour. */
  color: string;
  disabled?: boolean;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

const swatchStyles = css({
  boxSizing: "border-box",
  appearance: "none",
  flex: "none",
  width: "24px",
  height: "24px",
  margin: 0,
  padding: 0,
  borderRadius: "sm",
  border: "1px solid token(colors.border.control)",
  background: "var(--swatch-color)",
  cursor: "pointer",
  outline: "none",
  WebkitTapHighlightColor: "transparent",
  _touch: { width: "44px", height: "44px" },
  // The chosen swatch is ringed in the accent, a gap away from its edge so
  // the ring never blends into a colour close to it. The ring is a shadow,
  // so the focus outline can sit outside it rather than fight it.
  "&[data-checked]": {
    boxShadow:
      "0 0 0 2px token(colors.bg.surface), 0 0 0 4px token(colors.accent.solid)",
  },
  _focusVisible: { ...focusRing.outset, outlineOffset: "6px" },
  "&[data-disabled]": { cursor: "not-allowed", opacity: 0.5 },
});

/** One colour in a SwatchGroup. */
export function Swatch<V = string>(props: SwatchProps<V>) {
  const { value, label, color, disabled, className, ref } = props;
  return (
    <Tooltip title={label}>
      <BaseRadio.Root
        ref={ref}
        value={value}
        disabled={disabled}
        aria-label={label}
        className={cx(swatchStyles, className)}
        style={{ "--swatch-color": color } as CSSProperties}
      />
    </Tooltip>
  );
}
