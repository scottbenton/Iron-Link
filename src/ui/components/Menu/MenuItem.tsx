import { Menu as BaseMenu } from "@base-ui/react/menu";
import { ComponentProps, ReactElement, forwardRef } from "react";

import { cx } from "styled-system/css";

import { ItemContent, ItemContentProps } from "./ItemContent";
import { menuItemInsetStyles, menuItemStyles } from "./menuStyles";
import { textLabel } from "./textLabel";
import { useItemContentAria } from "./useItemContentAria";

export interface MenuItemProps
  extends ItemContentProps,
    Omit<
      ComponentProps<typeof BaseMenu.Item>,
      "className" | "children" | "render"
    > {
  /** `danger` for destructive actions such as Delete Character. */
  tone?: "default" | "danger";
  className?: string;
  /** Render as another element; set `nativeButton` for a `<button>`. */
  render?: ReactElement;
}

/** An action in a menu. Closes the menu when chosen unless `closeOnClick` is false. */
export const MenuItem = forwardRef<HTMLDivElement, MenuItemProps>(
  function MenuItem(props, ref) {
    const {
      icon,
      description,
      shortcut,
      keyShortcuts,
      inset,
      tone,
      className,
      children,
      label,
      ...rest
    } = props;
    const { ids, aria } = useItemContentAria({
      description,
      shortcut,
      keyShortcuts,
      ariaLabel: rest["aria-label"],
    });
    return (
      <BaseMenu.Item
        ref={ref}
        {...aria}
        className={cx(
          menuItemStyles({ tone }),
          inset && !icon && menuItemInsetStyles,
          className,
        )}
        label={textLabel(children, label)}
        {...rest}
      >
        <ItemContent
          icon={icon}
          description={description}
          shortcut={shortcut}
          ids={ids}
        >
          {children}
        </ItemContent>
      </BaseMenu.Item>
    );
  },
);
