import { CheckCircle } from "@phosphor-icons/react";
import { ReactNode, Ref, useId } from "react";

import { CssProp, withCssProp } from "ui/styles/cssProp";

import { css, cx } from "styled-system/css";

import {
  areaStyles,
  cardStyles,
  checkStyles,
  descriptionStyles,
  footerStyles,
  headStyles,
  iconStyles,
  titleRowStyles,
  titleStyles,
} from "../RadioCard/radioCardStyles";

const buttonStyles = css({
  width: "100%",
  margin: 0,
  border: 0,
  background: "transparent",
  color: "inherit",
  font: "inherit",
});

export interface ChoiceCardProps extends CssProp {
  /** The card's name, in the heading face. */
  title: ReactNode;
  /** A line or two on what the choice means. */
  description?: ReactNode;
  /** An icon shown in a tile before the title. */
  icon?: ReactNode;
  /** `none` drops the tile behind the icon. */
  iconFrame?: "tile" | "none";
  /** `sm` for a grid of short choices: less padding, a smaller title. */
  size?: "md" | "sm";
  /** Chosen: the card is drawn as a checked RadioCard. */
  pressed: boolean;
  onClick?: () => void;
  disabled?: boolean;
  /** Ids of more text that describes the card. */
  describedBy?: string[];
  /** Extra content inside the card's button, under the description. */
  children?: ReactNode;
  /**
   * Content below the button, outside it, so it may hold its own controls,
   * links or radio group.
   */
  footer?: ReactNode;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * A RadioCard whose selectable area is a pressed button (`aria-pressed`)
 * rather than a radio, drawn and moving exactly like one. For a choice of
 * one whose cards hold what a radio group can't: a radio group of their own,
 * such as a truth option's sub-table, in the `footer`. The caller keeps one
 * card of the set pressed. Prefer `RadioCard` whenever it fits.
 */
export function ChoiceCard(props: ChoiceCardProps) {
  const {
    title,
    description,
    icon,
    iconFrame = "tile",
    size = "md",
    pressed,
    onClick,
    disabled,
    describedBy = [],
    children,
    footer,
    className,
    ref,
  } = withCssProp(props);
  const titleId = useId();
  const descriptionId = useId();
  const describedByIds = [
    ...(description ? [descriptionId] : []),
    ...describedBy,
  ];

  return (
    <div
      className={cx(cardStyles, className)}
      data-checked={pressed ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-size={size}
    >
      <button
        ref={ref}
        type="button"
        aria-pressed={pressed}
        aria-labelledby={titleId}
        aria-describedby={
          describedByIds.length ? describedByIds.join(" ") : undefined
        }
        disabled={disabled}
        onClick={onClick}
        className={cx(areaStyles, buttonStyles)}
        data-card-area=""
        data-disabled={disabled ? "" : undefined}
      >
        <span className={headStyles}>
          <span className={titleRowStyles}>
            {icon && (
              <span className={iconStyles} data-frame={iconFrame} aria-hidden>
                {icon}
              </span>
            )}
            <span id={titleId} className={titleStyles}>
              {title}
            </span>
          </span>
          <span className={checkStyles} data-part="check" aria-hidden>
            <CheckCircle weight="fill" />
          </span>
        </span>
        {description && (
          <div id={descriptionId} className={descriptionStyles}>
            {description}
          </div>
        )}
        {children}
      </button>
      {footer && <div className={footerStyles}>{footer}</div>}
    </div>
  );
}
