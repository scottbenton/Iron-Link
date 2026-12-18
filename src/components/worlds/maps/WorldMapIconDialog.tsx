import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogHeader,
} from "ui/components/Dialog";
import { TextField } from "ui/components/TextField";
import { ArrowsOutCardinalIcon, TrashIcon } from "ui/icons";
import { Stack } from "ui/primitives";

import {
  IconColors,
  IconDefinition,
  RequiredIconDefinition,
} from "types/Icon.type";

import { WorldIconPanel } from "../WorldIconPickerDialog/WorldIconPanel";
import { useCategoryIconSet } from "../WorldIconPickerDialog/useCategoryIconSet";
import {
  getCategoryIconPaths,
  isMaterialCategoryIconKey,
} from "../categories/categoryIcons";

// The database keeps labels to this length.
export const WORLD_MAP_ICON_LABEL_MAX_LENGTH = 100;

// Picks icons from the places shortlist first.
const PLACES = { name: "", supportsMap: true, supportsBonds: false };

export interface WorldMapIconDialogProps {
  /** The icon and label it opens on. */
  icon: IconDefinition | null;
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
// before it is put down or to change one already there. Saving shows the
// change on the map at once.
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

  const submit = () => {
    if (!draft.key) return;
    onSave(
      { key: draft.key, color: draft.color ?? IconColors.Grey },
      labelDraft.trim() || null,
    );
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
      initialFocus={icon?.key ? labelRef : searchRef}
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
          <WorldIconPanel
            draft={draft}
            onDraftChange={setDraft}
            initialKey={initialKey}
            icons={icons}
            error={error}
            category={PLACES}
            searchRef={searchRef}
          />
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
        <Button type="submit" variant="primary" disabled={!draft.key}>
          {existing
            ? t("common.save", "Save")
            : t("worlds.maps.icons.add", "Add icon")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
