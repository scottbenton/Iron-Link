import { useTranslation } from "react-i18next";

import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogDoneButton,
  DialogHeader,
} from "ui/components/Dialog";
import { Text } from "ui/components/Text";
import { RulesText } from "ui/game/RulesText";
import { Stack } from "ui/primitives";

import { useUnseenReleaseNotes } from "./useUnseenReleaseNotes";

// Shown once to a signed-in person after an update that has release notes.
// Loaded lazily by ReleaseNotes; import that, not this.
// Closing it, by any means, records the running version as seen.
export default function ReleaseNotesDialog() {
  const { t } = useTranslation();
  const { notes, markSeen } = useUnseenReleaseNotes();

  return (
    <Dialog open={notes.length > 0} onClose={markSeen} size="md">
      <DialogHeader title={t("release-notes.title", "What's New")} />
      <DialogBody>
        <Stack gap="6">
          {notes.map((note) => (
            <Stack key={note.version} as="section" gap="2">
              <Stack gap="0.5">
                <Text variant="h3">{note.title}</Text>
                <Text variant="caption" color="muted">
                  {t("release-notes.version", "Version {{version}}", {
                    version: note.version,
                  })}
                </Text>
              </Stack>
              <RulesText markdown={note.body} openWebLinksInNewTab />
            </Stack>
          ))}
        </Stack>
      </DialogBody>
      <DialogActions>
        <DialogDoneButton />
      </DialogActions>
    </Dialog>
  );
}
