import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogDescription,
  DialogHeader,
} from "ui/components/Dialog";

import { useWorldMapsStore } from "stores/worldMaps.store";

export interface WorldMapClearDialogProps {
  entryId: string;
  open: boolean;
  onClose: () => void;
  onError: (cause: unknown) => void;
}

// Confirms clearing every painted cell. Pins and the background stay.
export function WorldMapClearDialog(props: WorldMapClearDialogProps) {
  const { entryId, open, onClose, onError } = props;
  const { t } = useTranslation();
  const clearMap = useWorldMapsStore((store) => store.clearMap);
  const [busy, setBusy] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);

  const clear = () => {
    setBusy(true);
    clearMap(entryId)
      .then(onClose)
      .catch(onError)
      .finally(() => setBusy(false));
  };

  return (
    <Dialog
      open={open}
      onClose={() => !busy && onClose()}
      size="xs"
      initialFocus={cancelRef}
    >
      <DialogHeader title={t("worlds.maps.clear.title", "Clear this map?")} />
      <DialogBody>
        <DialogDescription>
          {t(
            "worlds.maps.clear.message",
            "Every painted cell and path is removed. Pins and the background image stay where they are. This cannot be undone.",
          )}
        </DialogDescription>
      </DialogBody>
      <DialogActions>
        <Button
          ref={cancelRef}
          variant="ghost"
          disabled={busy}
          onClick={onClose}
        >
          {t("common.cancel", "Cancel")}
        </Button>
        <Button
          variant="danger"
          loading={busy}
          loadingLabel={t("worlds.maps.clear.clearing", "Clearing map")}
          onClick={clear}
        >
          {t("worlds.maps.clear.confirm", "Clear map")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
