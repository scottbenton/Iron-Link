import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { ReactNode } from "react";

import { CssProp, withCssProp } from "ui/styles/cssProp";

import { css, cx } from "styled-system/css";

export interface SwatchGroupProps<V = string> extends CssProp {
  /** The Swatches. */
  children: ReactNode;
  /** Names the group for screen readers. */
  "aria-label": string;
  /** The chosen value, when controlled. */
  value?: V;
  defaultValue?: V;
  onValueChange?: (value: V) => void;
  disabled?: boolean;
  className?: string;
}

const groupStyles = css({
  display: "flex",
  flexWrap: "wrap",
  gap: "1",
  minWidth: 0,
  _touch: { gap: "1.5" },
});

/**
 * One colour from a row of swatches, such as a map's terrain paints. Each
 * swatch is a radio named by its label, which shows as a tooltip, and arrow
 * keys move between them. The row wraps to its container.
 *
 * ```tsx
 * <SwatchGroup aria-label="Terrain" value={terrain} onValueChange={setTerrain}>
 *   <Swatch value="grass" label="Grass" color="#576e3b" />
 *   <Swatch value="water" label="Water" color="#415c6b" />
 * </SwatchGroup>
 * ```
 */
export function SwatchGroup<V = string>(props: SwatchGroupProps<V>) {
  const {
    children,
    "aria-label": ariaLabel,
    value,
    defaultValue,
    onValueChange,
    disabled,
    className,
  } = withCssProp(props);
  return (
    <BaseRadioGroup<V>
      aria-label={ariaLabel}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => onValueChange?.(next)}
      disabled={disabled}
      className={cx(groupStyles, className)}
    >
      {children}
    </BaseRadioGroup>
  );
}
