import { Radio as BaseRadio } from "@base-ui/react/radio";
import { CheckCircle } from "@phosphor-icons/react";
import { ReactNode, Ref, useId } from "react";

import { CssProp, withCssProp } from "ui/styles/cssProp";

import { cx } from "styled-system/css";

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
} from "./radioCardStyles";

export interface RadioCardProps<V = string> extends CssProp {
  /** What choosing this card sets the group to. */
  value: V;
  /** The card's name, in the heading face. */
  title: ReactNode;
  /** A line or two on what the choice means. */
  description?: ReactNode;
  /** An icon shown in a tile before the title. */
  icon?: ReactNode;
  /**
   * `none` drops the tile behind the icon, for a picture that is its own
   * shape, such as a scheme's logo.
   */
  iconFrame?: "tile" | "none";
  /** `sm` for a grid of short choices: less padding, a smaller title. */
  size?: "md" | "sm";
  disabled?: boolean;
  /** Ids of more text that describes the card, such as why it is disabled. */
  describedBy?: string[];
  /** Extra content inside the card's selectable area, under the description. */
  children?: ReactNode;
  /**
   * Content below the selectable area, outside the radio, so it may hold its
   * own buttons or links.
   */
  footer?: ReactNode;
  className?: string;
  ref?: Ref<HTMLElement>;
}

/** One card in a RadioCardGroup. */
export function RadioCard<V = string>(props: RadioCardProps<V>) {
  const {
    value,
    title,
    description,
    icon,
    iconFrame = "tile",
    size = "md",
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
    <BaseRadio.Root
      ref={ref}
      value={value}
      disabled={disabled}
      aria-labelledby={titleId}
      aria-describedby={
        describedByIds.length ? describedByIds.join(" ") : undefined
      }
      className={areaStyles}
      render={(radioProps, state) => (
        <div
          className={cx(cardStyles, className)}
          data-checked={state.checked ? "" : undefined}
          data-disabled={state.disabled ? "" : undefined}
          data-size={size}
        >
          <div {...radioProps} data-card-area="">
            <div className={headStyles}>
              <div className={titleRowStyles}>
                {icon && (
                  <span
                    className={iconStyles}
                    data-frame={iconFrame}
                    aria-hidden
                  >
                    {icon}
                  </span>
                )}
                <span id={titleId} className={titleStyles}>
                  {title}
                </span>
              </div>
              <span className={checkStyles} data-part="check" aria-hidden>
                <CheckCircle weight="fill" />
              </span>
            </div>
            {description && (
              <div id={descriptionId} className={descriptionStyles}>
                {description}
              </div>
            )}
            {children}
          </div>
          {footer && <div className={footerStyles}>{footer}</div>}
        </div>
      )}
    />
  );
}
