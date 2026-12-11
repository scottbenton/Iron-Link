import { ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogHeader,
} from "ui/components/Dialog";
import { IconButton } from "ui/components/IconButton";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuTrigger,
} from "ui/components/Menu";
import { ToolbarMenuButton } from "ui/components/Toolbar";
import { DotsThreeVerticalIcon, Icon } from "ui/icons";

import { useWorldMapsStore } from "stores/worldMaps.store";

import { WorldMapGrid, isHexGrid } from "lib/worldMap/grid";

import { IWorldMap } from "services/worldMaps.service";

import { WorldMapDescriptionDialog } from "./WorldMapDescriptionDialog";
import { WorldMapGridPicker } from "./WorldMapGridPicker";

export interface WorldMapOptionsProps {
  map: IWorldMap;
  painted: boolean;
  onError: (cause: unknown) => void;
  /**
   * The button joins a toolbar's arrow keys. Without it, the button stands
   * alone (the phone editor's header).
   */
  inToolbar?: boolean;
  /** More menu items, after the map's own. */
  children?: ReactNode;
}

// The map's settings, for editors, from a button at the end of the toolbar:
// hex flowers, the grid while nothing is painted, a description in words, and
// whatever the tools add (`children`).
export function WorldMapOptions(props: WorldMapOptionsProps) {
  const { map, painted, onError, inToolbar = false, children } = props;
  const { t } = useTranslation();
  const updateMap = useWorldMapsStore((store) => store.updateMap);
  const [gridOpen, setGridOpen] = useState(false);
  const [describing, setDescribing] = useState(false);
  const [grid, setGrid] = useState<WorldMapGrid>(map.grid);
  const [busy, setBusy] = useState(false);
  const label = t("worlds.maps.options", "Map options");
  const icon = <Icon icon={DotsThreeVerticalIcon} size="md" />;

  const saveGrid = () => {
    if (busy || grid === map.grid) return;
    setBusy(true);
    updateMap(map.entryId, { grid })
      .then(() => setGridOpen(false))
      .catch(onError)
      .finally(() => setBusy(false));
  };

  return (
    <>
      <Menu>
        {inToolbar ? (
          <ToolbarMenuButton label={label} icon={icon} />
        ) : (
          <MenuTrigger render={<IconButton label={label}>{icon}</IconButton>} />
        )}
        <MenuContent align="end">
          {isHexGrid(map.grid) && (
            <MenuCheckboxItem
              checked={map.hexFlowers}
              onCheckedChange={() =>
                updateMap(map.entryId, { hexFlowers: !map.hexFlowers }).catch(
                  onError,
                )
              }
              description={t(
                "worlds.maps.hex-flowers-help",
                "Outline clusters of 19 hexes",
              )}
            >
              {t("worlds.maps.hex-flowers", "Hex flowers")}
            </MenuCheckboxItem>
          )}
          <MenuItem
            disabled={painted}
            description={
              painted
                ? t(
                    "worlds.maps.change-grid-blocked",
                    "Clear the map to change its grid",
                  )
                : undefined
            }
            onClick={() => {
              setGrid(map.grid);
              setGridOpen(true);
            }}
          >
            {t("worlds.maps.change-grid", "Change grid")}
          </MenuItem>
          <MenuItem
            description={t(
              "worlds.maps.description.menu-help",
              "Read by screen readers with the map",
            )}
            onClick={() => setDescribing(true)}
          >
            {t("worlds.maps.description.title", "Describe the map")}
          </MenuItem>
          {children}
        </MenuContent>
      </Menu>
      <Dialog
        open={gridOpen}
        size="md"
        onClose={() => !busy && setGridOpen(false)}
        onSubmit={saveGrid}
      >
        <DialogHeader title={t("worlds.maps.change-grid", "Change grid")} />
        <DialogBody>
          <WorldMapGridPicker value={grid} onChange={setGrid} disabled={busy} />
        </DialogBody>
        <DialogActions>
          <Button
            variant="ghost"
            disabled={busy}
            onClick={() => setGridOpen(false)}
          >
            {t("common.cancel", "Cancel")}
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={grid === map.grid}
            loading={busy}
            loadingLabel={t("worlds.maps.change-grid-saving", "Changing grid")}
          >
            {t("worlds.maps.change-grid-save", "Change grid")}
          </Button>
        </DialogActions>
      </Dialog>
      {describing && (
        <WorldMapDescriptionDialog
          map={map}
          onClose={() => setDescribing(false)}
          onError={onError}
        />
      )}
    </>
  );
}
