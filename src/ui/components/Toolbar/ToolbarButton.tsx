import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { ComponentProps, ReactElement, ReactNode, forwardRef } from "react";

import { css, cx } from "styled-system/css";

import { Tooltip } from "../Tooltip";
import { buttonStyles } from "./buttonStyles";

export interface ToolbarButtonProps
  extends Omit<
    ComponentProps<typeof BaseToolbar.Button>,
    "className" | "children" | "render"
  > {
  /**
   * The button's name. An icon button shows it as a tooltip; a text button
   * shows it as its text.
   */
  label: string;
  /** The icon. Without one, the label is shown as text. */
  icon?: ReactNode;
  /** Show the label beside the icon. */
  showLabel?: boolean;
  /**
   * Every label a shown label can change to, such as each text type. The
   * button keeps the width of the widest, so it doesn't resize, and move
   * the controls after it, as its label changes.
   */
  labelOptions?: readonly string[];
  /**
   * A toggle's state, such as Bold being on: `aria-pressed` and a neutral
   * fill. Leave it out for plain actions. For a set of toggles, a
   * `ToggleGroup` with `variant="ghost"` and `tone="neutral"` looks the
   * same and joins the toolbar's arrow keys.
   */
  pressed?: boolean;
  /** A keyboard hint for the tooltip, such as "Ctrl+B". */
  shortcut?: string;
  /**
   * The same shortcut for screen readers, in `aria-keyshortcuts` syntax
   * ("Control+B"), since the tooltip's wording isn't a valid value.
   */
  keyShortcuts?: string;
  /**
   * Another trigger to render as this button, such as `<Menu.Trigger />`
   * or `<Select.Trigger />`, so it joins the toolbar's arrow keys.
   */
  render?: ReactElement;
  className?: string;
}

// Every label option sits in one grid cell, so the cell is as wide as the
// widest. Only the current label shows; the rest are hidden from sight and
// from screen readers.
const labelStackStyles = css({
  display: "inline-grid",
  textAlign: "start",
  "& > *": { gridArea: "1 / 1" },
});
const sizerStyles = css({ visibility: "hidden" });

/** A toolbar control: an icon button with a tooltip, a toggle, or text. */
export const ToolbarButton = forwardRef<HTMLButtonElement, ToolbarButtonProps>(
  function ToolbarButton(props, ref) {
    const {
      label,
      icon,
      showLabel,
      labelOptions,
      pressed,
      shortcut,
      keyShortcuts,
      render,
      className,
      ...rest
    } = props;
    const iconOnly = !!icon && !showLabel;
    const button = (
      <BaseToolbar.Button
        ref={ref}
        render={render}
        aria-label={iconOnly ? label : undefined}
        aria-pressed={pressed}
        aria-keyshortcuts={keyShortcuts}
        className={cx(buttonStyles({ iconOnly }), className)}
        {...rest}
      >
        {icon}
        {!iconOnly &&
          (labelOptions?.length ? (
            <span className={labelStackStyles}>
              <span>{label}</span>
              {labelOptions.map((option) => (
                <span key={option} aria-hidden className={sizerStyles}>
                  {option}
                </span>
              ))}
            </span>
          ) : (
            label
          ))}
      </BaseToolbar.Button>
    );
    if (!iconOnly) return button;
    return (
      <Tooltip title={shortcut ? `${label} (${shortcut})` : label}>
        {button}
      </Tooltip>
    );
  },
);
