import { useTranslation } from "react-i18next";

import { MenuItem, MenuSeparator } from "../Menu";
import { SortableMoveMenuItems, useSortableList } from "../Sortable";

export interface NoteTabMenuItemsProps {
  /** The note tab the menu was opened on. */
  tabId: string;
  onClose: (id: string) => void;
}

/** A note tab's context menu: the Move items, then Close. */
export function NoteTabMenuItems(props: NoteTabMenuItemsProps) {
  const { tabId, onClose } = props;
  const { t } = useTranslation();
  const { ids, move } = useSortableList();
  return (
    <>
      <SortableMoveMenuItems
        index={ids.indexOf(tabId)}
        count={ids.length}
        orientation="horizontal"
        onMove={(toIndex) => move(tabId, toIndex)}
      />
      <MenuSeparator />
      <MenuItem onClick={() => onClose(tabId)}>
        {t("ui.note-tabs.close-tab", "Close")}
      </MenuItem>
    </>
  );
}
