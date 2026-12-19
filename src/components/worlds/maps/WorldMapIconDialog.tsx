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
import { ArrowsOutCardinalIcon, TrashIcon } from "ui/icons";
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

type IconTab = "icon" | "space";

// Both panels share one grid cell, so the dialog keeps the Icon panel's size
// when switching. The Space panel mounts only while shown, so its planets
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
  /** Picks a new spot for an icon already on the map. */
  onMove?: () => void;
  /** Where focus goes when the dialog closes for a move. */
  moveFocus?: () => HTMLElement | null;
  onClose: () => void;
}

// Chooses an icon, its colour and an optional label for an icon on a map,
// before it is put down or to change one already there. The Space tab
// makes a pixel-art planet instead, saved with a glyph for its type that
// shows wherever the planet cannot be drawn. Saving shows the change on the
// map at once.
export function WorldMapIconDialog(props: WorldMapIconDialogProps) {
  const {
    icon,
    label,
    existing,
    onSave,
    onRemove,
    onMove,
    moveFocus,
    onClose,
  } = props;
  const { t } = useTranslation();
  const [draft, setDraft] = useState<IconDefinition>({
    key: icon?.key ?? null,
    color: icon?.color ?? IconColors.Grey,
  });
  const savedPlanet = parseGeneratedPlanet(icon?.generated);
  const { planet, setPlanet, firstSeed, newSet } =
    useGeneratedPlanetDraft(savedPlanet);
  const [tab, setTab] = useState<IconTab>(savedPlanet ? "space" : "icon");
  const [labelDraft, setLabelDraft] = useState(label ?? "");
  const { icons, error } = useCategoryIconSet();
  const searchRef = useRef<HTMLInputElement>(null);
  const labelRef = useRef<HTMLInputElement>(null);
  const movingRef = useRef(false);
  // The icon it opened on leads the grid, so it is in view and selected.
  const initialKey =
    icon?.key &&
    (isMaterialCategoryIconKey(icon.key) ||
      getCategoryIconPaths(icons, icon.key))
      ? icon.key
      : null;

  const canSave = tab === "space" || !!draft.key;

  const submit = () => {
    if (!canSave) return;
    const chosen: RequiredIconDefinition =
      tab === "space"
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
      finalFocus={() => (movingRef.current && moveFocus?.()) || true}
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
              <SectionTab value="space">
                {t("worlds.entries.space-tab", "Space")}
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
              <TabPanel value="space" css={panelCss}>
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
          (onRemove || onMove) && (
            <>
              {onRemove && (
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
              )}
              {onMove && (
                <Button
                  variant="ghost"
                  startIcon={<ArrowsOutCardinalIcon />}
                  onClick={() => {
                    movingRef.current = true;
                    onMove();
                    onClose();
                  }}
                >
                  {t("worlds.maps.icons.move", "Move")}
                </Button>
              )}
            </>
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
