import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogHeader,
} from "ui/components/Dialog";
import { SectionTab, SectionTabList, TabPanel, Tabs } from "ui/components/Tabs";
import { TextField } from "ui/components/TextField";
import { TrashIcon } from "ui/icons";
import { Grid, Stack } from "ui/primitives";

import {
  IconColors,
  IconDefinition,
  RequiredIconDefinition,
} from "types/Icon.type";

import { parseGeneratedPlanet } from "lib/pixelArt/pixelArtSettings";
import { getPlanetGlyph } from "lib/pixelArt/planetGlyphs";

import { WorldIconGeneratePanel } from "../WorldIconPickerDialog/WorldIconGeneratePanel";
import { WorldIconPanel } from "../WorldIconPickerDialog/WorldIconPanel";
import { useCategoryIconSet } from "../WorldIconPickerDialog/useCategoryIconSet";
import { useGeneratedPlanetDraft } from "../WorldIconPickerDialog/useGeneratedPlanetDraft";
import {
  getCategoryIconPaths,
  isMaterialCategoryIconKey,
} from "../categories/categoryIcons";

// The database keeps labels to this length.
export const WORLD_MAP_ICON_LABEL_MAX_LENGTH = 100;

// Picks icons from the places shortlist first.
const PLACES = { name: "", supportsMap: true, supportsBonds: false };

type IconTab = "icon" | "generate";

// Both panels share one grid cell, so the dialog keeps the Icon panel's size
// when switching. The Generate panel mounts only while shown, so its planets
// draw only then.
const panelCss = {
  gridArea: "1 / 1",
  minWidth: 0,
  "&[hidden]": {
    display: { base: "none", sm: "block" },
    visibility: "hidden",
  },
} as const;

export interface WorldMapIconDialogProps {
  /** The icon and label it opens on. */
  icon: RequiredIconDefinition | null;
  label: string | null;
  /** True for an icon already on the map, which can be removed. */
  existing: boolean;
  onSave: (icon: RequiredIconDefinition, label: string | null) => void;
  onRemove?: () => void;
  onClose: () => void;
}

// Chooses an icon, its colour and an optional label for an icon on a map,
// before it is put down or to change one already there. The Generate tab
// makes a pixel-art planet instead, saved with a glyph for its type that
// shows wherever the planet cannot be drawn. Saving shows the change on the
// map at once.
export function WorldMapIconDialog(props: WorldMapIconDialogProps) {
  const { icon, label, existing, onSave, onRemove, onClose } = props;
  const { t } = useTranslation();
  const [draft, setDraft] = useState<IconDefinition>({
    key: icon?.key ?? null,
    color: icon?.color ?? IconColors.Grey,
  });
  const savedPlanet = parseGeneratedPlanet(icon?.generated);
  const { planet, setPlanet, firstSeed, newSet } =
    useGeneratedPlanetDraft(savedPlanet);
  const [tab, setTab] = useState<IconTab>(savedPlanet ? "generate" : "icon");
  const [labelDraft, setLabelDraft] = useState(label ?? "");
  const { icons, error } = useCategoryIconSet();
  const searchRef = useRef<HTMLInputElement>(null);
  const labelRef = useRef<HTMLInputElement>(null);
  // The icon it opened on leads the grid, so it is in view and selected.
  const initialKey =
    icon?.key &&
    (isMaterialCategoryIconKey(icon.key) ||
      getCategoryIconPaths(icons, icon.key))
      ? icon.key
      : null;

  const canSave = tab === "generate" || !!draft.key;

  const submit = () => {
    if (!canSave) return;
    const chosen: RequiredIconDefinition =
      tab === "generate"
        ? { ...getPlanetGlyph(planet.type), generated: planet }
        : { key: draft.key ?? "", color: draft.color ?? IconColors.Grey };
    onSave(chosen, labelDraft.trim() || null);
    onClose();
  };

  return (
    <Dialog
      open
      size="md"
      onClose={onClose}
      onSubmit={submit}
      // An icon already chosen is most often relabelled; a first one is
      // searched for.
      initialFocus={icon?.key || savedPlanet ? labelRef : searchRef}
    >
      <DialogHeader
        title={
          existing
            ? t("worlds.maps.icons.edit-title", "Edit icon")
            : t("worlds.maps.icons.add-title", "Add icon")
        }
      />
      <DialogBody>
        <Stack gap="4">
          <TextField
            ref={labelRef}
            label={t("worlds.maps.icons.label", "Label (optional)")}
            value={labelDraft}
            onValueChange={setLabelDraft}
            maxLength={WORLD_MAP_ICON_LABEL_MAX_LENGTH}
          />
          <Tabs value={tab} onValueChange={(next) => setTab(next as IconTab)}>
            <SectionTabList
              variant="underline"
              aria-label={t("worlds.maps.icons.look-tabs", "Icon or planet")}
            >
              <SectionTab value="icon">
                {t("worlds.entries.icon-tab", "Icon")}
              </SectionTab>
              <SectionTab value="generate">
                {t("worlds.entries.generate-tab", "Generate")}
              </SectionTab>
            </SectionTabList>
            <Grid paddingBlockStart="3">
              <TabPanel value="icon" keepMounted css={panelCss}>
                <WorldIconPanel
                  draft={draft}
                  onDraftChange={setDraft}
                  initialKey={initialKey}
                  icons={icons}
                  error={error}
                  category={PLACES}
                  searchRef={searchRef}
                />
              </TabPanel>
              <TabPanel value="generate" css={panelCss}>
                <WorldIconGeneratePanel
                  planet={planet}
                  onPlanetChange={setPlanet}
                  firstSeed={firstSeed}
                  onNewSet={newSet}
                />
              </TabPanel>
            </Grid>
          </Tabs>
        </Stack>
      </DialogBody>
      <DialogActions
        start={
          existing &&
          onRemove && (
            <Button
              variant="ghost"
              startIcon={<TrashIcon />}
              onClick={() => {
                onRemove();
                onClose();
              }}
            >
              {t("worlds.maps.icons.remove", "Remove from map")}
            </Button>
          )
        }
      >
        <Button variant="ghost" onClick={onClose}>
          {t("common.cancel", "Cancel")}
        </Button>
        <Button type="submit" variant="primary" disabled={!canSave}>
          {existing
            ? t("common.save", "Save")
            : t("worlds.maps.icons.add", "Add icon")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
