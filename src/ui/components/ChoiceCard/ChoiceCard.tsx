import { CheckCircle } from "@phosphor-icons/react";
import { MouseEvent, ReactNode, Ref, useId } from "react";

import { CssProp, withCssProp } from "ui/styles/cssProp";
import { ledgeHeight } from "ui/styles/ledge";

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

// A press on one of these, inside the card, is the control's, not the card's.
const OWN_CONTROLS =
  "a, button, input, label, select, textarea, [role=radio], [role=checkbox]";

const buttonStyles = css({
  width: "100%",
  margin: 0,
  border: 0,
  background: "transparent",
  color: "inherit",
  font: "inherit",
});

// Anywhere on the card outside its own controls chooses it, and pressing
// there sinks it as pressing the button does. With `controls` the button
// keeps to its content, so they sit right under the description, and the
// footer takes the bottom of a card stretched to its row's tallest.
const choiceCardStyles = css({
  "&[data-clickable]": { cursor: "pointer" },
  [`&[data-clickable]:active:not(:has(:is(${OWN_CONTROLS}):active))`]: {
    "--ledge-height": ledgeHeight.sunk,
    transform: "translateY(var(--spacing-sink))",
    transitionDuration: "instant",
  },
  "&:has(> [data-card-controls]) > [data-card-area]": { flex: "none" },
});

const controlsStyles = css({
  paddingInline: "4",
  marginTop: "-1",
  paddingBottom: "3",
  "&:last-child": { paddingBottom: "4" },
  "& + [data-card-footer]": { marginTop: "auto" },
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
   * Controls that belong with the description, such as a radio group of the
   * card's own: right under the button, outside it.
   */
  controls?: ReactNode;
  /**
   * Content at the bottom of the card, outside the button, so it may hold
   * its own controls or links.
   */
  footer?: ReactNode;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * A RadioCard whose selectable area is a pressed button (`aria-pressed`)
 * rather than a radio, drawn and moving exactly like one. For a choice of
 * one whose cards hold what a radio group can't: a radio group of their own,
 * such as a truth option's sub-table, in `controls`, or links in the
 * `footer`. A click anywhere on the card but those chooses it too; the
 * button is the way in for keyboards and screen readers. The caller keeps
 * one card of the set pressed. Prefer `RadioCard` whenever it fits.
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
    controls,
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

  const clickable = !!onClick && !disabled;
  // The button handles its own clicks. Anything else on the card chooses it,
  // unless it is one of the card's own controls or ends a text selection.
  const handleCardClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!clickable) return;
    const target = event.target as Element;
    if (target.closest(OWN_CONTROLS)) return;
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed) return;
    onClick();
  };

  return (
    // Mouse only, as a label is: keyboards reach the card's button.
    <div
      className={cx(cardStyles, choiceCardStyles, className)}
      onClick={handleCardClick}
      data-clickable={clickable ? "" : undefined}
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
      {controls && (
        <div className={controlsStyles} data-card-controls="">
          {controls}
        </div>
      )}
      {footer && (
        <div className={footerStyles} data-card-footer="">
          {footer}
        </div>
      )}
    </div>
  );
}
