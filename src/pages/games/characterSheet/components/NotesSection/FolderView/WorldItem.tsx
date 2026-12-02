import { useState } from "react";
import { useTranslation } from "react-i18next";

import { NoteCard } from "ui/game/NoteCard";
import { GlobeIcon } from "ui/icons";

import { LinkWorldDialog } from "../WorldView/LinkWorldDialog";

// An invitation to link a world, the one tile in a Guide's world section while
// the game has no world (LinkWorldSection). Visibility lives in FolderView.
export function WorldItem() {
  const { t } = useTranslation();
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);

  return (
    <>
      <NoteCard
        icon={<GlobeIcon />}
        title={t("worlds.game.link-a-world", "Link a World")}
        link={{
          render: <button type="button" />,
          onClick: () => setLinkDialogOpen(true),
        }}
      />
      {/* Mounted only while open: the dialog loads the user's worlds on mount. */}
      {linkDialogOpen && (
        <LinkWorldDialog open onClose={() => setLinkDialogOpen(false)} />
      )}
    </>
  );
}
