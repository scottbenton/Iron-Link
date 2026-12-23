import { useTranslation } from "react-i18next";

import { NoteCardMarker } from "ui/game/NoteCard";
import { LockIcon } from "ui/icons";

// The lock on an entry only Guides can see, in a guided world.
export function WorldEntryGuidesOnlyIcon() {
  const { t } = useTranslation();
  return (
    <NoteCardMarker
      icon={LockIcon}
      label={t(
        "worlds.entries.guides-only-entry",
        "Only Guides can see this entry",
      )}
    />
  );
}
