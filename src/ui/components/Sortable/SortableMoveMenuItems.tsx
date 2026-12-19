import { useTranslation } from "react-i18next";

import { MenuItem } from "../Menu";

export interface SortableMoveMenuItemsProps {
  index: number;
  count: number;
  /** Up and Down for a column, Left and Right for a row. */
  orientation: "vertical" | "horizontal";
  onMove: (toIndex: number) => void;
}

/**
 * Menu items that move an item one place either way or to either end of its
 * list, for anyone who can't drag it. A move that can't apply is disabled.
 */
export function SortableMoveMenuItems(props: SortableMoveMenuItemsProps) {
  const { index, count, orientation, onMove } = props;
  const { t } = useTranslation();
  const atStart = index <= 0;
  const atEnd = index >= count - 1;
  const vertical = orientation === "vertical";
  return (
    <>
      <MenuItem disabled={atStart} onClick={() => onMove(index - 1)}>
        {vertical
          ? t("ui.sortable.move-up", "Move Up")
          : t("ui.sortable.move-left", "Move Left")}
      </MenuItem>
      <MenuItem disabled={atEnd} onClick={() => onMove(index + 1)}>
        {vertical
          ? t("ui.sortable.move-down", "Move Down")
          : t("ui.sortable.move-right", "Move Right")}
      </MenuItem>
      <MenuItem disabled={atStart} onClick={() => onMove(0)}>
        {vertical
          ? t("ui.sortable.move-to-top", "Move to Top")
          : t("ui.sortable.move-to-start", "Move to Start")}
      </MenuItem>
      <MenuItem disabled={atEnd} onClick={() => onMove(count - 1)}>
        {vertical
          ? t("ui.sortable.move-to-bottom", "Move to Bottom")
          : t("ui.sortable.move-to-end", "Move to End")}
      </MenuItem>
    </>
  );
}
