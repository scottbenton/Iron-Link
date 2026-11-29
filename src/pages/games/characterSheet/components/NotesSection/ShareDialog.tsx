import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { PermissionsSelector } from "components/permissions/PermissionsSelector";
import type { PermissionOption } from "components/permissions/permissionCompatibility";

import { Button } from "ui/components/Button";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogHeader,
} from "ui/components/Dialog";

import { useGamePermissions } from "pages/games/gamePageLayout/hooks/usePermissions";

import { useUID } from "stores/auth.store";
import { GamePermission } from "stores/game.store";
import { useNotesStore } from "stores/notes.store";

import { GameType } from "repositories/game.repository";
import { EditPermissions, ReadPermissions } from "repositories/shared.types";

import { getItemName } from "./FolderView/getFolderName";
import { isNoteEditPermissionAllowed } from "./notePermissionCompatibility";

export interface ShareDialogProps {
  open: boolean;
  onClose: () => void;
  item: {
    type: "folder" | "note";
    id: string;
  };
}

export function ShareDialog(props: ShareDialogProps) {
  const { item, open, onClose } = props;

  const ownerId = useNotesStore((store) => {
    if (item.type === "folder") {
      return store.folderState.folders[item.id]?.creator;
    } else {
      return store.noteState.notes[item.id]?.creator;
    }
  });
  const currentViewPermissions = useNotesStore((store) => {
    if (item.type === "folder") {
      return store.folderState.folders[item.id]?.readPermissions;
    } else {
      return store.noteState.notes[item.id]?.readPermissions;
    }
  });
  const currentEditPermissions = useNotesStore((store) => {
    if (item.type === "folder") {
      return store.folderState.folders[item.id]?.editPermissions;
    } else {
      return store.noteState.notes[item.id]?.editPermissions;
    }
  });

  const parentFolder = useNotesStore((store) => {
    let parentFolderId: string | null;
    if (item.type === "folder") {
      parentFolderId = store.folderState.folders[item.id]?.parentFolderId;
    } else {
      parentFolderId = store.noteState.notes[item.id]?.parentFolderId;
    }
    if (!parentFolderId) {
      return undefined;
    }
    return store.folderState.folders[parentFolderId];
  });

  const { t } = useTranslation();
  const uid = useUID();

  const { gameType, gamePermission } = useGamePermissions();

  const { type } = item;

  const [updatedViewPermissions, setUpdatedViewPermissions] = useState(
    currentViewPermissions,
  );
  const [updatedWritePermissions, setUpdatedWritePermissions] = useState(
    currentEditPermissions,
  );

  // Each opening starts from the item's permissions as they are now.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setUpdatedViewPermissions(currentViewPermissions);
      setUpdatedWritePermissions(currentEditPermissions);
    }
  }

  // Notes are shared within a game, so the audiences follow its type. Each
  // audience can be offered for viewing and for editing. The author may
  // share their own items, and any Guide may share an item kept for the
  // Guides (as getPermissions allows), so a Guide who isn't the author is
  // offered the Guides' audiences rather than nothing.
  const isAuthor = uid !== undefined && uid === ownerId;
  const isGuide = gamePermission === GamePermission.Guide;
  const isGuidesItem =
    currentViewPermissions === ReadPermissions.OnlyGuides ||
    currentEditPermissions === EditPermissions.OnlyGuides;
  const { readOptions, writeOptions } = useMemo(() => {
    const readOptions: PermissionOption<ReadPermissions>[] = [];
    const writeOptions: PermissionOption<EditPermissions>[] = [];
    const addOption = (
      label: string,
      read: ReadPermissions,
      edit: EditPermissions,
    ) => {
      readOptions.push({ label, value: read });
      writeOptions.push({ label, value: edit });
    };

    if (isAuthor) {
      addOption(
        t("notes.share-permissions.only-you", "Only You"),
        ReadPermissions.OnlyAuthor,
        EditPermissions.OnlyAuthor,
      );
    }
    if (isGuide && isGuidesItem) {
      addOption(
        t("notes.share-permissions.only-guides", "Only the Guide(s)"),
        ReadPermissions.OnlyGuides,
        EditPermissions.OnlyGuides,
      );
    }
    if (!isAuthor && !(isGuide && isGuidesItem)) {
      return { readOptions, writeOptions };
    }
    if (gameType === GameType.Guided) {
      addOption(
        isAuthor
          ? t(
              "notes.share-permissions.author-and-guides",
              "You and the Guide(s)",
            )
          : t(
              "notes.share-permissions.other-author-and-guides",
              "The Author and the Guide(s)",
            ),
        ReadPermissions.GuidesAndAuthor,
        EditPermissions.GuidesAndAuthor,
      );
    }
    if (gameType !== GameType.Solo) {
      addOption(
        t("notes.share-permissions.all-players", "All Players"),
        ReadPermissions.AllPlayers,
        EditPermissions.AllPlayers,
      );
    }
    return { readOptions, writeOptions };
  }, [isAuthor, isGuide, isGuidesItem, t, gameType]);

  const updateNoteFolderPermissions = useNotesStore(
    (store) => store.updateFolderPermissions,
  );
  const updateNotePermissions = useNotesStore(
    (store) => store.updateNotePermissions,
  );
  const handleShare = () => {
    onClose();

    if (type === "folder") {
      updateNoteFolderPermissions(
        item.id,
        updatedViewPermissions,
        updatedWritePermissions,
      )
        .then(() => {})
        .catch(() => {});
    } else {
      updateNotePermissions(
        item.id,
        updatedViewPermissions,
        updatedWritePermissions,
      )
        .then(() => {})
        .catch(() => {});
    }
  };

  if (!parentFolder) {
    return null;
  }

  const inheritedText = t(
    "notes.share-permissions.inherited",
    "Inherited from {{parentFolderName}}",
    {
      parentFolderName: getItemName({
        name: parentFolder.name,
        t,
        isRootPlayerFolder: parentFolder.isRootPlayerFolder,
      }),
    },
  );

  const title =
    type === "folder"
      ? t("notes.shareFolder", "Share Folder")
      : t("notes.share", "Share Note");

  return (
    <Dialog open={open} onClose={onClose} onSubmit={handleShare}>
      <DialogHeader title={title} />
      <DialogBody>
        <PermissionsSelector
          readOptions={readOptions}
          editOptions={writeOptions}
          readPermissions={updatedViewPermissions}
          editPermissions={updatedWritePermissions}
          isEditPermissionAllowed={isNoteEditPermissionAllowed}
          onChange={({ readPermissions, editPermissions }) => {
            if (readPermissions) setUpdatedViewPermissions(readPermissions);
            if (editPermissions) setUpdatedWritePermissions(editPermissions);
          }}
          readHelperText={
            updatedViewPermissions === parentFolder.readPermissions
              ? inheritedText
              : undefined
          }
          editHelperText={
            updatedWritePermissions === parentFolder.editPermissions
              ? inheritedText
              : undefined
          }
        />
      </DialogBody>
      <DialogActions>
        <Button variant="ghost" onClick={onClose}>
          {t("common.cancel", "Cancel")}
        </Button>
        <Button variant="primary" type="submit">
          {t("common.save-changes", "Save Changes")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
