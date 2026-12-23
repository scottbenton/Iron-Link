import { ComponentProps, ReactNode } from "react";

import { CaretDownIcon } from "ui/icons";

import { css, cx } from "styled-system/css";

import { fieldShellStyles } from "./fieldStyles";

const valueStyles = css({
  flex: "1 1 auto",
  minWidth: 0,
  overflowWrap: "anywhere",
});

const placeholderStyles = css({ color: "fg.subtle" });

const caretStyles = css({
  display: "inline-flex",
  flex: "none",
  color: "fg.muted",
  transition: "rotate token(durations.fast) token(easings.out)",
  "& > svg": { width: "icon.md", height: "icon.md" },
  "[aria-expanded=true] > &": { rotate: "180deg" },
  ":disabled > &": { color: "fg.disabled" },
});

export interface FieldButtonProps
  extends Omit<ComponentProps<"button">, "type" | "children"> {
  /** The current value, or the placeholder when `empty`. */
  children: ReactNode;
  /** Shows the children as a muted placeholder. */
  empty?: boolean;
  invalid?: boolean;
  /** Id for the value text, to name or describe the button with. */
  valueId?: string;
}

/**
 * A field-shaped button for a value chosen somewhere else (a disclosure or
 * a dialog the caller opens): the field's well, the value, and a caret that
 * turns while `aria-expanded` is true. Use Select or Combobox when the
 * choices fit a list.
 */
export function FieldButton(props: FieldButtonProps) {
  const { children, empty, invalid, valueId, className, ...rest } = props;
  return (
    <button
      type="button"
      className={cx(fieldShellStyles({ kind: "button" }), className)}
      aria-invalid={invalid || undefined}
      {...rest}
    >
      <span
        id={valueId}
        className={cx(valueStyles, empty && placeholderStyles)}
      >
        {children}
      </span>
      <span className={caretStyles} aria-hidden>
        <CaretDownIcon weight="bold" />
      </span>
    </button>
  );
}
