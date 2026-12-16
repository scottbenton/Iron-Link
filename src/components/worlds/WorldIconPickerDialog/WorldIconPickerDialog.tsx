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
  GeneratedPlanet,
  MAX_SEED,
  defaultPlanet,
  parseGeneratedPlanet,
  randomSeed,
} from "lib/pixelArt/pixelArtSettings";

import {
  getCategoryIconPaths,
  isMaterialCategoryIconKey,
} from "../categories/categoryIcons";
import type { IconPickerCategory } from "../categories/iconPickerOrder";
import {
  VARIANT_COUNT,
  WorldIconGeneratePanel,
} from "./WorldIconGeneratePanel";
import { WorldIconPanel } from "./WorldIconPanel";
import { WorldIconUploadPanel } from "./WorldIconUploadPanel";
import { useCategoryIconSet } from "./useCategoryIconSet";

type PickerTab = "icon" | "image" | "generate";

// The first seed of a set of variations, leaving room for the whole set.
function firstSeedOfSet(seed: number): number {
  return Math.min(seed, MAX_SEED - VARIANT_COUNT + 1);
}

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
  // Adds a Generate tab for a pixel-art planet, saved on the icon as
  // `generated` with no key.
  allowGenerated?: boolean;
}

// Chooses an icon and its color for a world category or entry. It opens on
// the icon shown today (an entry's own, else the one it inherits) so either
// the icon or the color can be changed alone. An entry's picker passes
// onUploadImage, which adds Icon and Image tabs so an upload is as easy to
// find as an icon, and allowGenerated, which adds a Generate tab for a
// pixel-art planet; categories have neither and get no tabs. An entry with a
// generated planet opens on the Generate tab. The grid is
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
    allowGenerated = false,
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
  // The planet the entry shows: its own, else one it inherits (a Starforged
  // look from its fields), unless it has an icon of its own.
  const inheritedPlanet =
    allowGenerated && !value?.key
      ? parseGeneratedPlanet(inherited?.generated)
      : null;
  const savedPlanet = allowGenerated
    ? (parseGeneratedPlanet(value?.generated) ?? inheritedPlanet)
    : null;
  const [planet, setPlanet] = useState<GeneratedPlanet>(
    () =>
      savedPlanet ?? defaultPlanet("terran-wet", firstSeedOfSet(randomSeed())),
  );
  const [firstSeed, setFirstSeed] = useState(() => firstSeedOfSet(planet.seed));
  const [tab, setTab] = useState<PickerTab>(savedPlanet ? "generate" : "icon");
  const searchRef = useRef<HTMLInputElement>(null);

  const newSet = () => {
    const seed = firstSeedOfSet(randomSeed());
    setFirstSeed(seed);
    setPlanet((current) => ({ ...current, seed }));
  };

  const save = () => {
    if (tab === "generate") {
      // Saving the inherited planet unchanged keeps following the fields.
      const keepsInherited =
        !value?.generated &&
        !!inheritedPlanet &&
        JSON.stringify(planet) === JSON.stringify(inheritedPlanet);
      onSave(
        keepsInherited ? null : { key: null, color: null, generated: planet },
      );
      onClose();
      return;
    }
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
  const panelCss = {
    gridArea: "1 / 1",
    minWidth: 0,
    "&[hidden]": {
      display: { base: "none", sm: "block" },
      visibility: "hidden",
    },
  } as const;

  if (onUploadImage || allowGenerated) {
    body = (
      <Tabs value={tab} onValueChange={(next) => setTab(next as PickerTab)}>
        <SectionTabList
          variant="underline"
          aria-label={t("worlds.entries.icon-tabs", "Icon or image")}
        >
          <SectionTab value="icon">
            {t("worlds.entries.icon-tab", "Icon")}
          </SectionTab>
          {onUploadImage && (
            <SectionTab value="image">
              {t("worlds.entries.image-tab", "Image")}
            </SectionTab>
          )}
          {allowGenerated && (
            <SectionTab value="generate">
              {t("worlds.entries.generate-tab", "Generate")}
            </SectionTab>
          )}
        </SectionTabList>
        {/* The panels share one grid cell. Phones show one at a time; wider
            screens keep the Icon and Image panels in the cell, invisible, so
            the dialog keeps the Icon panel's size when switching. The
            Generate panel mounts only while shown, so its planets draw only
            then. */}
        <Grid paddingBlockStart="3">
          <TabPanel value="icon" keepMounted css={panelCss}>
            {iconPanel}
          </TabPanel>
          {onUploadImage && (
            <TabPanel value="image" keepMounted css={panelCss}>
              <WorldIconUploadPanel
                onUploadImage={onUploadImage}
                disabled={uploadDisabled}
              />
            </TabPanel>
          )}
          {allowGenerated && (
            <TabPanel value="generate" css={panelCss}>
              <WorldIconGeneratePanel
                planet={planet}
                onPlanetChange={setPlanet}
                firstSeed={firstSeed}
                onNewSet={newSet}
              />
            </TabPanel>
          )}
        </Grid>
      </Tabs>
    );
  }

  return (
    <Dialog
      open
      size="md"
      onClose={onClose}
      initialFocus={savedPlanet ? undefined : searchRef}
    >
      <DialogHeader title={title} />
      <DialogBody>{body}</DialogBody>
      <DialogActions>
        <Button variant="ghost" onClick={onClose}>
          {t("common.cancel", "Cancel")}
        </Button>
        {tab !== "image" && (
          <Button variant="primary" onClick={save}>
            {t("common.save", "Save")}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
