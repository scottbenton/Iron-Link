import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogDoneButton,
  DialogHeader,
} from "ui/components/Dialog";
import { IconTileButton } from "ui/game/IconTileButton";
import { Box } from "ui/primitives";

import { useWorldCategoriesStore } from "stores/worldCategories.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";

import {
  IWorldEntry,
  WorldEntriesService,
} from "services/worldEntries.service";

import { WorldIconPickerDialog } from "../WorldIconPickerDialog";
import { WorldEntryIcon } from "./WorldEntryIcon";
import { useWorldEntryImage } from "./useWorldEntryImage";
import { useWorldEntryInheritedIcon } from "./useWorldEntryInheritedIcon";

// The icon or portrait beside an entry's name. A portrait opens full size
// for everyone; an icon opens the icon picker for people who can edit, which
// can also upload an image (the same upload and crop as More, Add image).
export function WorldEntryHeaderIcon({
  entry,
  canEdit,
  onError,
}: {
  entry: IWorldEntry;
  canEdit: boolean;
  onError: (cause: unknown) => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const updateEntry = useWorldEntriesStore((store) => store.updateEntry);
  const category = useWorldCategoriesStore(
    (store) => store.categories[entry.categoryId],
  );
  const inheritedIcon = useWorldEntryInheritedIcon(entry);
  const image = useWorldEntryImage(entry, onError);

  const hasImage = !!entry.imageFilename;
  if (!hasImage && !canEdit)
    return <WorldEntryIcon entry={entry} size="large" />;

  const label = hasImage
    ? t("worlds.entries.view-image", "View image")
    : t("worlds.entries.choose-icon", "Choose icon");
  return (
    <>
      <IconTileButton
        size="md"
        label={label}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <WorldEntryIcon entry={entry} size="large" />
      </IconTileButton>
      {open && entry.imageFilename && (
        <Dialog open size="lg" onClose={() => setOpen(false)}>
          <DialogHeader title={entry.name} />
          <DialogBody>
            <Box
              css={{
                "& > img": {
                  display: "block",
                  maxWidth: "100%",
                  // As large as the dialog allows without scrolling.
                  maxHeight: "70vh",
                  marginInline: "auto",
                },
              }}
            >
              <img
                src={WorldEntriesService.getWorldEntryImageUrl(
                  entry.worldId,
                  entry.id,
                  entry.imageFilename,
                )}
                alt={entry.imageDescription || entry.name}
              />
            </Box>
          </DialogBody>
          <DialogActions>
            <DialogDoneButton label={t("common.done", "Done")} />
          </DialogActions>
        </Dialog>
      )}
      {open && !entry.imageFilename && (
        <WorldIconPickerDialog
          value={entry.icon}
          inherited={inheritedIcon}
          category={category}
          title={t("worlds.entries.choose-icon-title", "Choose entry icon")}
          onSave={(icon) => {
            updateEntry(entry.id, { icon }).catch(onError);
          }}
          onClose={() => setOpen(false)}
          onUploadImage={(file) => {
            const close = () => setOpen(false);
            if (!file) image.choose(close);
            else if (image.takeFile(file)) close();
          }}
          uploadDisabled={image.busy}
        />
      )}
      {canEdit && image.input}
      {canEdit && image.dialog}
    </>
  );
}
