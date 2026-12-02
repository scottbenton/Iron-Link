import { ReactNode, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogHeader,
} from "ui/components/Dialog";
import { SectionTab, SectionTabList, TabPanel, Tabs } from "ui/components/Tabs";
import { Grid } from "ui/primitives";

import { IconColors, IconDefinition } from "types/Icon.type";

import {
  getCategoryIconPaths,
  isMaterialCategoryIconKey,
} from "../categories/categoryIcons";
import type { IconPickerCategory } from "../categories/iconPickerOrder";
import { WorldIconPanel } from "./WorldIconPanel";
import { WorldIconUploadPanel } from "./WorldIconUploadPanel";
import { useCategoryIconSet } from "./useCategoryIconSet";

type PickerTab = "icon" | "image";

export interface WorldIconPickerDialogProps {
  value: IconDefinition | null;
  // Shown when value has no icon. Saving it unchanged keeps inheriting.
  inherited?: IconDefinition | null;
  // The category being edited, or the entry's category, which decides the
  // shortlist group shown first.
  category?: IconPickerCategory | null;
  title: string;
  onSave: (value: IconDefinition | null) => void;
  onClose: () => void;
  // Starts the upload with the dropped file, or with none to open the file
  // chooser. The caller closes the picker once a file reaches cropping, so a
  // cancelled or refused file leaves it open.
  onUploadImage?: (file?: File) => void;
  uploadDisabled?: boolean;
}

// Chooses an icon and its color for a world category or entry. It opens on
// the icon shown today (an entry's own, else the one it inherits) so either
// the icon or the color can be changed alone. An entry's picker passes
// onUploadImage, which adds Icon and Image tabs so an upload is as easy to
// find as an icon; categories have no images and get no tabs. The grid is
// in sections (iconPickerOrder.ts): a shortlist led by the group that fits
// the category, then icons already in the world, then all the rest.
// Nothing is saved until Save.
export function WorldIconPickerDialog(props: WorldIconPickerDialogProps) {
  const {
    value,
    inherited = null,
    category = null,
    title,
    onSave,
    onClose,
    onUploadImage,
    uploadDisabled = false,
  } = props;
  const { t } = useTranslation();
  const initial = value?.key ? value : inherited?.key ? inherited : null;
  const [draft, setDraft] = useState<IconDefinition>({
    key: initial?.key ?? null,
    color: initial?.color ?? IconColors.Grey,
  });
  const { icons, error } = useCategoryIconSet();
  // The icon it opened on leads the grid, so it is in view and selected. A
  // renamed icon's stored key stands in for its new name, so it shows once.
  const initialKey =
    initial?.key &&
    (isMaterialCategoryIconKey(initial.key) ||
      getCategoryIconPaths(icons, initial.key))
      ? initial.key
      : null;
  const [tab, setTab] = useState<PickerTab>("icon");
  const searchRef = useRef<HTMLInputElement>(null);

  const save = () => {
    const keepsInherited =
      !value?.key &&
      draft.key === inherited?.key &&
      draft.color === (inherited?.color ?? IconColors.Grey);
    onSave(draft.key && !keepsInherited ? draft : null);
    onClose();
  };

  const iconPanel = (
    <WorldIconPanel
      draft={draft}
      onDraftChange={setDraft}
      initialKey={initialKey}
      icons={icons}
      error={error}
      category={category}
      searchRef={searchRef}
    />
  );

  let body: ReactNode = iconPanel;
  if (onUploadImage) {
    body = (
      <Tabs value={tab} onValueChange={(next) => setTab(next as PickerTab)}>
        <SectionTabList
          variant="underline"
          aria-label={t("worlds.entries.icon-tabs", "Icon or image")}
        >
          <SectionTab value="icon">
            {t("worlds.entries.icon-tab", "Icon")}
          </SectionTab>
          <SectionTab value="image">
            {t("worlds.entries.image-tab", "Image")}
          </SectionTab>
        </SectionTabList>
        {/* Both panels share one grid cell. Phones show one at a time; wider
            screens keep the hidden one in the cell, invisible, so the dialog
            keeps the Icon panel's size when switching. */}
        <Grid paddingBlockStart="3">
          <TabPanel
            value="icon"
            keepMounted
            css={{
              gridArea: "1 / 1",
              minWidth: 0,
              "&[hidden]": {
                display: { base: "none", sm: "block" },
                visibility: "hidden",
              },
            }}
          >
            {iconPanel}
          </TabPanel>
          <TabPanel
            value="image"
            keepMounted
            css={{
              gridArea: "1 / 1",
              minWidth: 0,
              "&[hidden]": {
                display: { base: "none", sm: "block" },
                visibility: "hidden",
              },
            }}
          >
            <WorldIconUploadPanel
              onUploadImage={onUploadImage}
              disabled={uploadDisabled}
            />
          </TabPanel>
        </Grid>
      </Tabs>
    );
  }

  return (
    <Dialog open size="md" onClose={onClose} initialFocus={searchRef}>
      <DialogHeader title={title} />
      <DialogBody>{body}</DialogBody>
      <DialogActions>
        <Button variant="ghost" onClick={onClose}>
          {t("common.cancel", "Cancel")}
        </Button>
        {tab === "icon" && (
          <Button variant="primary" onClick={save}>
            {t("common.save", "Save")}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
