import { ArrowsHorizontalIcon } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";

import { IconButton } from "../../components/IconButton";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
} from "../../components/Menu";

/** How far Wider and Narrower move the edge, as Shift+Arrow on the handle does. */
const WIDTH_STEP = 64;

export interface SidebarWidthMenuProps {
  width: number;
  minWidth: number;
  maxWidth: number;
  defaultWidth: number;
  onWidthChange: (width: number) => void;
}

/**
 * Changes the sidebar's width with single presses, for anyone who can't
 * drag the resize handle. The menu stays open so a step can be repeated.
 */
export function SidebarWidthMenu(props: SidebarWidthMenuProps) {
  const { width, minWidth, maxWidth, defaultWidth, onWidthChange } = props;
  const { t } = useTranslation();

  const step = (delta: number) =>
    onWidthChange(Math.min(maxWidth, Math.max(minWidth, width + delta)));

  return (
    <Menu>
      <MenuTrigger
        render={
          <IconButton
            label={t("ui.sidebar.width", "Sidebar Width")}
            size="sm"
            tooltipSide="bottom"
          >
            <ArrowsHorizontalIcon />
          </IconButton>
        }
      />
      <MenuContent align="end">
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
