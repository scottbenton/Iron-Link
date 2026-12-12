import { ComponentProps } from "react";
import { useTranslation } from "react-i18next";

import { Menu, MenuContent, MenuItem } from "../../components/Menu";

/** How far Wider and Narrower move the edge, as Shift+Arrow on the handle does. */
const WIDTH_STEP = 64;

export interface SidebarWidthMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where the menu opens: the point on the handle that was clicked. */
  anchor: ComponentProps<typeof MenuContent>["anchor"];
  /** The sidebar's side; the menu opens toward the page. */
  side: "start" | "end";
  /** Where focus goes when it closes. */
  finalFocus: ComponentProps<typeof MenuContent>["finalFocus"];
  width: number;
  minWidth: number;
  maxWidth: number;
  defaultWidth: number;
  onWidthChange: (width: number) => void;
}

/**
 * Changes the sidebar's width with single presses, for anyone who can't
 * drag the resize handle. A click on the handle opens it, so it takes no
 * room in the header. It stays open so a step can be repeated.
 */
export function SidebarWidthMenu(props: SidebarWidthMenuProps) {
  const {
    open,
    onOpenChange,
    anchor,
    side,
    finalFocus,
    width,
    minWidth,
    maxWidth,
    defaultWidth,
    onWidthChange,
  } = props;
  const { t } = useTranslation();

  const step = (delta: number) =>
    onWidthChange(Math.min(maxWidth, Math.max(minWidth, width + delta)));

  return (
    <Menu open={open} onOpenChange={onOpenChange}>
      <MenuContent
        anchor={anchor}
        side={side === "start" ? "inline-end" : "inline-start"}
        align="start"
        finalFocus={finalFocus}
      >
        <MenuItem
          closeOnClick={false}
          disabled={width >= maxWidth}
          onClick={() => step(WIDTH_STEP)}
        >
          {t("ui.sidebar.wider", "Wider")}
        </MenuItem>
        <MenuItem
          closeOnClick={false}
          disabled={width <= minWidth}
          onClick={() => step(-WIDTH_STEP)}
        >
          {t("ui.sidebar.narrower", "Narrower")}
        </MenuItem>
        <MenuItem
          disabled={width === defaultWidth}
          onClick={() => onWidthChange(defaultWidth)}
        >
          {t("ui.sidebar.default-width", "Default Width")}
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
