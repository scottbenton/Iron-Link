import { useState } from "react";
import { useTranslation } from "react-i18next";

import { createInfoSnackbar } from "providers/SnackbarProvider";

import { RequiredIconDefinition } from "types/Icon.type";

import { useWorldMapsStore } from "stores/worldMaps.store";

import { snapToGrid } from "lib/worldMap/content";
import { Point, WorldMapGrid } from "lib/worldMap/grid";

import { IWorldMapIcon } from "services/worldMaps.service";

import { categoryIconName } from "../categories/categoryIcons";
import { WorldMapIconDialog } from "./WorldMapIconDialog";
import { WorldMapPointerEvent } from "./WorldMapViewport";

type IconDialogState =
  | { type: "new"; point: Point }
  | { type: "edit"; icon: IWorldMapIcon };

// The icon tool: icons placed straight on an entry's map, with an optional
// label and no entry behind them. A tap opens the icon dialog to put one
// down; the tool stays in hand so several can go down in a row, each
// starting from the last icon chosen. Moves and removals can be undone.
export function useWorldMapIcons(
  mapEntryId: string,
  grid: WorldMapGrid,
  icons: Record<string, IWorldMapIcon>,
  onError: (cause: unknown) => void,
) {
  const { t } = useTranslation();
  const addIcon = useWorldMapsStore((store) => store.addIcon);
  const updateIcon = useWorldMapsStore((store) => store.updateIcon);
  const removeIcon = useWorldMapsStore((store) => store.removeIcon);
  const [dialog, setDialog] = useState<IconDialogState>();
  const [lastIcon, setLastIcon] = useState<RequiredIconDefinition>();

  const nameOf = (icon: IWorldMapIcon) =>
    icon.label ?? categoryIconName(icon.icon.key);

  const onToolPointer = (event: WorldMapPointerEvent) => {
    if (event.phase !== "end") return;
    setDialog({ type: "new", point: snapToGrid(grid, event.point) });
  };

  const create = (
    point: Point,
    icon: RequiredIconDefinition,
    label: string | null,
  ) => {
    setLastIcon(icon);
    addIcon({
      id: crypto.randomUUID(),
      mapEntryId,
      ...point,
      icon,
      label,
    }).catch(onError);
  };

  const save = (
    previous: IWorldMapIcon,
    icon: RequiredIconDefinition,
    label: string | null,
  ) => {
    setLastIcon(icon);
    updateIcon({ ...previous, icon, label }).catch(onError);
  };

  // Moves an icon and offers to put it back.
  const moveIcon = (id: string, point: Point) => {
    const before = icons[id];
    if (!before) return;
    const moved = snapToGrid(grid, point);
    if (before.x === moved.x && before.y === moved.y) return;
    updateIcon({ ...before, ...moved }).catch(onError);
    createInfoSnackbar(
      t("worlds.maps.icons.moved", "Moved {{name}}", { name: nameOf(before) }),
      {
        action: {
          label: t("worlds.maps.pins.undo", "Undo"),
          onClick: () => updateIcon(before).catch(onError),
        },
      },
    );
  };

  // Removes an icon and offers to bring it back as it was.
  const remove = (icon: IWorldMapIcon) => {
    removeIcon(icon).catch(onError);
    createInfoSnackbar(
      t("worlds.maps.icons.removed", "Removed {{name}}", {
        name: nameOf(icon),
      }),
      {
        action: {
          label: t("worlds.maps.pins.undo", "Undo"),
          onClick: () => addIcon(icon).catch(onError),
        },
      },
    );
  };

  const dialogElement =
    dialog?.type === "new" ? (
      <WorldMapIconDialog
        icon={lastIcon ?? null}
        label={null}
        existing={false}
        onSave={(icon, label) => create(dialog.point, icon, label)}
        onClose={() => setDialog(undefined)}
      />
    ) : dialog?.type === "edit" ? (
      <WorldMapIconDialog
        icon={dialog.icon.icon}
        label={dialog.icon.label}
        existing
        onSave={(icon, label) => save(dialog.icon, icon, label)}
        onRemove={() => remove(dialog.icon)}
        onClose={() => setDialog(undefined)}
      />
    ) : null;

  return {
    onToolPointer,
    moveIcon,
    edit: (icon: IWorldMapIcon) => setDialog({ type: "edit", icon }),
    dialog: dialogElement,
  };
}
