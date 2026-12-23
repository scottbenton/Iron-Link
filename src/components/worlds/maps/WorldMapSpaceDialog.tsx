import { Suspense, lazy, useState } from "react";
import { useTranslation } from "react-i18next";

import { Dialog, DialogHeader } from "ui/components/Dialog";
import { Progress } from "ui/components/Progress";
import { Box } from "ui/primitives";

import { useWorldMapsStore } from "stores/worldMaps.store";

import {
  SpaceBackground,
  defaultSpaceBackground,
  randomSeed,
} from "lib/pixelArt/pixelArtSettings";

import { IWorldMap } from "services/worldMaps.service";

const WorldMapSpaceDialogContent = lazy(
  () => import("./WorldMapSpaceDialogContent"),
);

export interface WorldMapSpaceDialogProps {
  map: IWorldMap;
  // The space the map shows without one of its own, to start from.
  inherited?: SpaceBackground | null;
  open: boolean;
  onClose: () => void;
  onError: (cause: unknown) => void;
}

// Sets a map's generated space background. It replaces a background image,
// which the menu item says, so saving needs no second question.
export function WorldMapSpaceDialog(props: WorldMapSpaceDialogProps) {
  const { map, inherited = null, open, onClose, onError } = props;
  const { t } = useTranslation();
  const setSpaceBackground = useWorldMapsStore(
    (store) => store.setSpaceBackground,
  );
  const [saving, setSaving] = useState(false);

  const save = (space: SpaceBackground) => {
    setSaving(true);
    setSpaceBackground(map, space)
      .then(onClose)
      .catch(onError)
      .finally(() => setSaving(false));
  };

  return (
    <Dialog open={open} onClose={onClose} size="md">
      <DialogHeader title={t("worlds.maps.space.title", "Space background")} />
      {open && (
        <Suspense
          fallback={
            <Box padding="4">
              <Progress label={t("worlds.maps.space.loading", "Loading")} />
            </Box>
          }
        >
          <WorldMapSpaceDialogContent
            initial={
              map.space ?? inherited ?? defaultSpaceBackground(randomSeed())
            }
            saving={saving}
            onSave={save}
            onCancel={onClose}
          />
        </Suspense>
      )}
    </Dialog>
  );
}
