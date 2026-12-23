import { useTranslation } from "react-i18next";

import { EmptyState } from "ui/layout/EmptyState";
import { Box } from "ui/primitives";
import { flowsWhileTextEditing } from "ui/styles/textEditing";

import type { IOpenNoteItem } from "stores/notes.store";

import { FolderView, FolderViewToolbar } from "../FolderView";
import { OpenItemWrapper } from "../Layout";
import { NoteView } from "../NoteView";
import { GameWorldView } from "../WorldView/GameWorldView";

export interface NoteTabContentsProps {
  tabItem: IOpenNoteItem;
  folderExists: boolean;
}

// What an open tab shows: a folder with its toolbar, a note, or the world.
export function NoteTabContents(props: NoteTabContentsProps) {
  const { tabItem, folderExists } = props;
  const { t } = useTranslation();

  if (tabItem.type === "world") {
    // The world's own views keep their toolbars sticky inside this scroller.
    return (
      <Box
        flex="1 1 auto"
        minHeight="0"
        overflowY="auto"
        css={flowsWhileTextEditing}
      >
        <GameWorldView worldId={tabItem.itemId} worldView={tabItem.worldView} />
      </Box>
    );
  }
  if (tabItem.type === "note") {
    return <NoteView openNoteId={tabItem.itemId} />;
  }
  if (!folderExists) {
    // Unreadable folders are filtered out, like deleted ones.
    return (
      <EmptyState
        title={t("notes.folder-missing-title", "Folder unavailable")}
        message={t(
          "notes.folder-missing",
          "This folder was deleted, or you do not have access to it.",
        )}
        css={{ marginBlockStart: "8" }}
      />
    );
  }
  return (
    <>
      <FolderViewToolbar folderId={tabItem.itemId} />
      <OpenItemWrapper>
        <FolderView folderId={tabItem.itemId} />
      </OpenItemWrapper>
    </>
  );
}
