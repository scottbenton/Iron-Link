import { Toolbar } from "@base-ui/react/toolbar";
import { ComponentProps, ReactNode, forwardRef } from "react";

import { cx } from "styled-system/css";

import { Tooltip } from "../../components/Tooltip";
import { CssProp, withCssProp } from "../../styles/cssProp";
import { toolbarButtonStyles } from "./actionToolbarButtonStyles";

export interface ActionToolbarIconLinkProps
  extends Omit<ComponentProps<typeof Toolbar.Link>, "className" | "children">,
    CssProp {
  /** The accessible name, also shown as the tooltip. */
  label: string;
  /** The icon. */
  children: ReactNode;
  className?: string;
}

/**
 * An icon-only link in the strip, such as a page's settings, named by
 * `label` and shown as a tooltip. Pass a router link through `render`:
 * `render={<RouterLink to={path} />}`. It is one of the strip's arrow-key
 * stops, and stays a link to screen readers.
 */
export const ActionToolbarIconLink = forwardRef<
  HTMLAnchorElement,
  ActionToolbarIconLinkProps
>(function ActionToolbarIconLink(props, ref) {
  const { label, children, className, ...rest } = withCssProp(props);
  return (
    <Tooltip title={label} side="bottom">
      <Toolbar.Link
        ref={ref}
        aria-label={label}
        className={cx(toolbarButtonStyles({ iconOnly: true }), className)}
        {...rest}
      >
        {children}
      </Toolbar.Link>
    </Tooltip>
  );
});
