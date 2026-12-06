import { useState } from "react";
import { useTranslation } from "react-i18next";

import { createInfoSnackbar } from "providers/SnackbarProvider";

import { RequiredIconDefinition } from "types/Icon.type";

import { useWorldMapsStore } from "stores/worldMaps.store";

import { snapToGrid } from "lib/worldMap/content";
import { Point, WorldMapGrid } from "lib/worldMap/grid";

import { IWorldMapIcon } from "services/worldMaps.service";

import { WorldMapIconDialog } from "./WorldMapIconDialog";
import { WorldMapPointerEvent } from "./WorldMapViewport";
import { getWorldMapIconName } from "./worldMapSpots";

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

  // Moves icons to a new spot. Returns how to put them back, or undefined
  // when nothing moved.
  const moveIcons = (ids: string[], point: Point): (() => void) | undefined => {
    const moved = snapToGrid(grid, point);
    const before = ids.flatMap((id) => {
      const icon = icons[id];
      return icon && (icon.x !== moved.x || icon.y !== moved.y) ? [icon] : [];
    });
    if (before.length === 0) return undefined;
    before.forEach((icon) => updateIcon({ ...icon, ...moved }).catch(onError));
    return () => before.forEach((icon) => updateIcon(icon).catch(onError));
  };

  // Removes an icon and offers to bring it back as it was.
  const remove = (icon: IWorldMapIcon) => {
    removeIcon(icon).catch(onError);
    createInfoSnackbar(
      t("worlds.maps.icons.removed", "Removed {{name}}", {
        name: getWorldMapIconName(icon),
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
    moveIcons,
    edit: (icon: IWorldMapIcon) => setDialog({ type: "edit", icon }),
    dialog: dialogElement,
  };
}
