import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";

import { DialogTitleWithCloseButton } from "components/DialogTitleWithCloseButton";
import { MarkdownRenderer } from "components/MarkdownRenderer";

import { useUnseenReleaseNotes } from "./useUnseenReleaseNotes";

// Shown once to a signed-in person after an update that has release notes.
// Loaded lazily by ReleaseNotes; import that, not this.
// Closing it, by any means, records the running version as seen.
export default function ReleaseNotesDialog() {
  const { t } = useTranslation();
  const { notes, markSeen } = useUnseenReleaseNotes();

  return (
    <Dialog open={notes.length > 0} onClose={markSeen} maxWidth="sm" fullWidth>
      <DialogTitleWithCloseButton onClose={markSeen}>
        {t("release-notes.title", "What's New")}
      </DialogTitleWithCloseButton>
      <DialogContent>
        {notes.map((note) => (
          <Box key={note.version} component="section" mb={3}>
            <Typography variant="h6" component="h3">
              {note.title}
            </Typography>
            <Typography variant="overline" color="textSecondary">
              {t("release-notes.version", "Version {{version}}", {
                version: note.version,
              })}
            </Typography>
            <MarkdownRenderer
              markdown={note.body}
              typographyVariant="body1"
              openLinksInNewTab
            />
          </Box>
        ))}
      </DialogContent>
      <DialogActions>
        <Button variant="contained" onClick={markSeen}>
          {t("common.done", "Done")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
