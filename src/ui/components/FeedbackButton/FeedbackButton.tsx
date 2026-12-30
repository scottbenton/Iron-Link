import { Check } from "@phosphor-icons/react";
import { ReactNode, useEffect, useRef, useState } from "react";

import { Button, ButtonProps } from "ui/components/Button";
import { IconButton } from "ui/components/IconButton";

import { css } from "styled-system/css";

const swapStyles = css({
  display: "inline-grid",
  placeItems: "center",
  // Without a border there is nothing to be centred in, so the shorter label
  // sits beside the icon, as it would in any other button.
  "&[data-align=start]": { justifyItems: "start" },
  "& > *": {
    gridArea: "1 / 1",
    display: "inline-flex",
    alignItems: "center",
    transitionProperty: "opacity, filter, scale",
    transitionDuration: "normal",
    transitionTimingFunction: "out",
    _reducedMotion: { filter: "none!", scale: "1!" },
  },
  "& > [data-on=false]": {
    opacity: 0,
    filter: "blur(3px)",
    scale: "0.6",
  },
});

export interface FeedbackButtonProps
  extends Omit<
    ButtonProps,
    "children" | "onClick" | "startIcon" | "endIcon" | "iconOnly"
  > {
  /** The button's name, and its visible label unless `iconOnly`. */
  label: string;
  /** Shown in place of the label once the action works. */
  doneLabel: string;
  /** Turns into a check once the action works. */
  icon: ReactNode;
  /** What the button does, and whether it worked, which shows the check. */
  onAction: () => boolean | Promise<boolean>;
  /**
   * Makes the accessible name from the label showing, for a button that needs
   * more than its label, such as the roll it acts on.
   */
  getName?: (label: string) => string;
  /** A square icon button with the label as its tooltip. */
  iconOnly?: boolean;
  /** How long the check shows, in milliseconds. */
  resetAfter?: number;
}

/**
 * A button that says on itself that its action worked: the icon turns into a
 * check and the label into `doneLabel` for a moment. The two labels fade into
 * each other in one space as wide as the longer, so nothing beside the button
 * moves; with reduced motion they only fade. The check keeps the button's own
 * text colour in every variant, so it reads the same on any background.
 *
 * It announces nothing: the caller knows what happened, so it calls
 * `useAnnounce` from `onAction`.
 */
export function FeedbackButton(props: FeedbackButtonProps) {
  const {
    label,
    doneLabel,
    icon,
    onAction,
    getName,
    iconOnly,
    resetAfter = 2000,
    variant,
    ...rest
  } = props;

  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const showDone = () => {
    setDone(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), resetAfter);
  };

  const press = async () => {
    if (await onAction()) showDone();
  };

  const shownLabel = done ? doneLabel : label;
  const shownIcon = (
    <span className={swapStyles} aria-hidden>
      <span data-on={!done}>{icon}</span>
      <span data-on={done}>
        <Check weight="bold" />
      </span>
    </span>
  );

  if (iconOnly) {
    return (
      <IconButton
        label={shownLabel}
        variant={variant}
        aria-label={getName?.(shownLabel) ?? shownLabel}
        onClick={press}
        {...rest}
      >
        {shownIcon}
      </IconButton>
    );
  }

  return (
    <Button
      variant={variant}
      aria-label={getName?.(shownLabel)}
      onClick={press}
      {...rest}
    >
      {shownIcon}
      <span
        className={swapStyles}
        data-align={
          variant === "ghost" || variant === "text" ? "start" : undefined
        }
      >
        <span data-on={!done} aria-hidden={done || undefined}>
          {label}
        </span>
        <span data-on={done} aria-hidden={!done || undefined}>
          {doneLabel}
        </span>
      </span>
    </Button>
  );
}
