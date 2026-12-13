import { ChangeEvent, ElementType, ReactNode, forwardRef, useId } from "react";

import { CssProp, withCssProp } from "ui/styles/cssProp";

import { css, cx } from "styled-system/css";

import { useControllableState } from "../../hooks/useControllableState";
import { dangerHalo, focusHalo } from "../Field/fieldStyles";
import { Text, TextVariant } from "../Text";
import { VisuallyHidden } from "../VisuallyHidden";

const wellStyles = css({
  display: "flex",
  alignItems: "center",
  gap: "1",
  minWidth: 0,
  // Reaches back past its column's start by its padding and border, so the
  // text lines up with what sits above and below it. Its end stays at the
  // column's end, where the page's other edges are.
  marginInlineStart: "calc(-1 * (1px + token(spacing.2)))",
  paddingInline: "2",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "transparent",
  borderRadius: "md",
  transitionProperty: "background-color, border-color, box-shadow",
  transitionDuration: "fast",
  transitionTimingFunction: "linear",
  "&:hover:not(:focus-within)": { background: "overlay.hover" },
  // Focused like a quiet field: the accent border and its halo.
  "&:focus-within": { borderColor: "accent.fg", boxShadow: focusHalo },
  "&[data-invalid]": { borderColor: "danger.fg" },
  "&[data-invalid]:focus-within": { boxShadow: dangerHalo },
});

const inputStyles = css({
  flex: "1 1 auto",
  minWidth: 0,
  margin: 0,
  padding: 0,
  border: 0,
  outline: "none",
  background: "transparent",
  color: "inherit",
  font: "inherit",
  // The heading's size, but never under 16px: iOS zooms the page into a
  // focused field with smaller text.
  fontSize: "max(token(fontSizes.md), 1em)",
  letterSpacing: "inherit",
});

const errorStyles = css({
  marginBlockStart: "1",
  fontSize: "sm",
  color: "danger.fg",
});

export interface TitleFieldProps extends CssProp {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Names the input, since the heading around it is its own label. */
  "aria-label": string;
  /** The heading element, such as "h1". */
  as?: ElementType;
  /** The heading's look. */
  variant?: TextVariant;
  /** Shown under the title and announced; marks the field invalid. */
  error?: ReactNode;
  /** A button after the text, such as a roll. */
  endAdornment?: ReactNode;
  placeholder?: string;
  maxLength?: number;
  className?: string;
}

/**
 * A page's title that can be renamed in place: the heading's own text in a
 * borderless input that shows a well on hover and an accent border while
 * focused. For the name of the record a page shows, such as a world entry.
 * Show plain heading text instead for people who cannot rename it.
 */
export const TitleField = forwardRef<HTMLInputElement, TitleFieldProps>(
  function TitleField(props, ref) {
    const {
      value: valueProp,
      defaultValue = "",
      onValueChange,
      "aria-label": ariaLabel,
      as = "h1",
      variant = "h1",
      error,
      endAdornment,
      placeholder,
      maxLength,
      className,
    } = withCssProp(props);
    const errorId = useId();
    const [value, setValue] = useControllableState(
      valueProp,
      defaultValue,
      onValueChange,
    );

    return (
      <div className={cx(css({ minWidth: 0 }), className)}>
        <Text as={as} variant={variant}>
          {/* Heading lists read a heading's text, and an input's value
              isn't text, so the value is here too. */}
          <VisuallyHidden>{value}</VisuallyHidden>
          <span className={wellStyles} data-invalid={error ? "" : undefined}>
            <input
              ref={ref}
              className={inputStyles}
              value={value}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                setValue(event.currentTarget.value)
              }
              aria-label={ariaLabel}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              placeholder={placeholder}
              maxLength={maxLength}
            />
            {endAdornment}
          </span>
        </Text>
        {error && (
          <p id={errorId} className={errorStyles} role="alert">
            {error}
          </p>
        )}
      </div>
    );
  },
);
