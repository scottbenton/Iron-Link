import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Link,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";

import { DialogTitleWithCloseButton } from "components/DialogTitleWithCloseButton";

import { useUnseenReleaseNotes } from "./useUnseenReleaseNotes";

// Shown once to a signed-in person after an update that has release notes.
// Closing it, by any means, records the running version as seen.
export function ReleaseNotesDialog() {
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
            {note.paragraphs.map((paragraph, index) => (
              <Typography key={index} mt={1}>
                {paragraph}
              </Typography>
            ))}
            {note.link && (
              <Typography mt={1}>
                <Link
                  href={note.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {note.link.label}
                </Link>
              </Typography>
            )}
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
