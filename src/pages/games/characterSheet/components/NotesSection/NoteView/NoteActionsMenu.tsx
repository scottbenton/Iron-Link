import { useTranslation } from "react-i18next";

import { IconButton } from "ui/components/IconButton";
import { MenuTrigger } from "ui/components/Menu";
import { ToolbarMenuButton } from "ui/components/Toolbar";
import { DotsThreeIcon } from "ui/icons";

import { NoteItemAction, NoteItemActionMenu } from "../NoteItemActions";

export interface NoteActionsMenuProps {
  actions: NoteItemAction[];
  /**
   * A button of its own rather than one of a toolbar's, for the end of a
   * phone's breadcrumbs row.
   */
  standalone?: boolean;
}

// The open note's own actions, at the end of its toolbar, or on a phone at
// the end of its breadcrumbs.
export function NoteActionsMenu(props: NoteActionsMenuProps) {
  const { actions, standalone } = props;
  const { t } = useTranslation();
  const label = t("note.editor-toolbar.note-actions", "Note actions");
  return (
    <NoteItemActionMenu
      actions={actions}
      trigger={
        standalone ? (
          <MenuTrigger
            render={
              <IconButton label={label} size="sm">
                <DotsThreeIcon weight="bold" />
              </IconButton>
            }
          />
        ) : (
          <ToolbarMenuButton
            label={label}
            icon={<DotsThreeIcon weight="bold" />}
          />
        )
      }
    />
  );
}
