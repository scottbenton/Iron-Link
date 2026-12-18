import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { createInfoSnackbar } from "providers/SnackbarProvider";

import { Alert } from "ui/components/Alert";
import { Button } from "ui/components/Button";
import { Dialog, DialogHeader } from "ui/components/Dialog";
import { MenuItem, MenuSeparator } from "ui/components/Menu";
import { Progress } from "ui/components/Progress";
import { useIsMobile } from "ui/hooks/useIsMobile";
import { CheckIcon, Icon, PencilSimpleIcon } from "ui/icons";
import { Box, VStack } from "ui/primitives";

import { useWorldEntriesStore } from "stores/worldEntries.store";
import {
  getDisplayedChunks,
  readWorldMapCell,
  useListenToWorldMap,
  useWorldMapState,
  useWorldMapsStore,
} from "stores/worldMaps.store";

import { Point } from "lib/worldMap/grid";
import { PaintSettings } from "lib/worldMap/paint";
import { WORLD_MAP_TERRAINS } from "lib/worldMap/terrain";

import { IWorldCategory } from "services/worldCategories.service";
import { IWorldEntry } from "services/worldEntries.service";
import { WorldMapsService } from "services/worldMaps.service";

import { getEditorErrorMessage } from "../categories/categoryEditor.utils";
import type { WorldNavigation } from "../worldNavigation";
import { WorldMapBackgroundSize } from "./WorldMapBackgroundSize";
import { WorldMapClearDialog } from "./WorldMapClearDialog";
import { WorldMapCreate } from "./WorldMapCreate";
import { WorldMapIconMarker } from "./WorldMapIconMarker";
import { WorldMapIconMoveStatus } from "./WorldMapIconMoveStatus";
import { WorldMapOptions } from "./WorldMapOptions";
import { WorldMapPaintPicker } from "./WorldMapPaintPicker";
import { WorldMapPinIcon } from "./WorldMapPinIcon";
import { WorldMapPinMarker } from "./WorldMapPinMarker";
import { WorldMapPinMenu } from "./WorldMapPinMenu";
import { WorldMapPinStatus } from "./WorldMapPinStatus";
import { WorldMapSpaceDialog } from "./WorldMapSpaceDialog";
import { WorldMapToolbar } from "./WorldMapToolbar";
import { WorldMapViewport } from "./WorldMapViewport";
import { useWorldMapBackgroundEditor } from "./useWorldMapBackgroundEditor";
import { useWorldMapBackgroundUpload } from "./useWorldMapBackgroundUpload";
import { useWorldMapIcons } from "./useWorldMapIcons";
import { useWorldMapPainting } from "./useWorldMapPainting";
import { useWorldMapPins } from "./useWorldMapPins";
import { useWorldMapSpace } from "./useWorldMapSpace";
import {
  getIconMarkerId,
  getWorldMapSpotLabel,
  groupWorldMapSpots,
  parseIconMarkerId,
} from "./worldMapSpots";
import {
  WorldMapTool,
  describeWorldMapCell,
  isPaintTool,
} from "./worldMapTools";

// Names show under pins from this zoom up.
const PIN_LABEL_SCALE = 0.5;

const DEFAULT_PAINT: PaintSettings = {
  tool: "brush",
  terrain: WORLD_MAP_TERRAINS[0].key,
  size: 0,
  eraser: "all",
};

export interface WorldEntryMapProps {
  entry: IWorldEntry;
  category: Pick<IWorldCategory, "supportsHierarchy">;
  canEdit: boolean;
  navigation: Pick<WorldNavigation, "getLinkProps">;
}

// An entry's map: its painted cells, its background, the entries inside it
// pinned where they are, and icons placed on it. Readers see only pins for
// entries they can read, and every icon.
export function WorldEntryMap(props: WorldEntryMapProps) {
  const { entry, category, canEdit, navigation } = props;
  const { t } = useTranslation();
  useListenToWorldMap(entry.id);
  const state = useWorldMapState(entry.id);
  const entries = useWorldEntriesStore((store) => store.entryState.entries);
  const [error, setError] = useState<string>();
  const onError = (cause: unknown) => setError(getEditorErrorMessage(cause));

  const map = state.map;
  const grid = map?.grid ?? "none";
  const space = useWorldMapSpace(entry, map);
  const [chosenTool, setTool] = useState<WorldMapTool>("pan");
  const [paintSettings, setPaintSettings] =
    useState<PaintSettings>(DEFAULT_PAINT);
  const [clearOpen, setClearOpen] = useState(false);
  const [spaceOpen, setSpaceOpen] = useState(false);
  const setSpaceBackground = useWorldMapsStore(
    (store) => store.setSpaceBackground,
  );
  // Narrow screens edit in a full-screen paint mode, as there is no room for
  // the editor beside the page; outside it the map only pans.
  const phone = useIsMobile();
  const [paintModeOpen, setPaintModeOpen] = useState(false);
  const paintMode = phone && paintModeOpen && canEdit;
  const backgroundEditor = useWorldMapBackgroundEditor(map, onError);
  const upload = useWorldMapBackgroundUpload(map, onError);
  // A tool that no longer applies (the grid went, the background went) falls
  // back to panning.
  const canPin = category.supportsHierarchy;
  const tool: WorldMapTool =
    !canEdit ||
    (phone && !paintMode) ||
    (isPaintTool(chosenTool) && grid === "none") ||
    (chosenTool === "pin" && !canPin) ||
    (chosenTool === "background" && !backgroundEditor.background)
      ? "pan"
      : chosenTool;
  // Editors drag pins to move them with the hand, as well as with the pin
  // tool; a finger lifts one with a long press.
  const canMovePins = canEdit && canPin && (tool === "pan" || tool === "pin");
  const canMoveIcons = canEdit && (tool === "pan" || tool === "icon");
  const settings = isPaintTool(tool)
    ? { ...paintSettings, tool }
    : paintSettings;
  const painting = useWorldMapPainting(entry.id, grid, settings);
  // Once a place is down, the hand comes back, to look at it or move it.
  const pinTool = useWorldMapPins(entry, grid, state.pins, onError, () =>
    setTool("pan"),
  );
  const viewportRef = useRef<HTMLDivElement>(null);
  // The edit dialog's Move hands over the icon tool, which needs the editor
  // (on a phone, paint mode) to be open.
  const iconTool = useWorldMapIcons(
    entry.id,
    grid,
    state.icons,
    onError,
    canEdit && (!phone || paintMode)
      ? {
          startMove: () => setTool("icon"),
          moveFocus: () => viewportRef.current,
          onMove: (icon, point) =>
            void moveMarker(getIconMarkerId(icon.id), point),
        }
      : undefined,
  );
  const chooseTool = (next: WorldMapTool) => {
    if (next !== "icon") iconTool.cancelMove();
    setTool(next);
  };
  const chunks = useMemo(
    () => getDisplayedChunks(state),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.chunks, state.pending],
  );
  // Places and icons sharing a spot are drawn as one marker.
  const spots = useMemo(
    () =>
      groupWorldMapSpots(
        grid,
        Object.values(state.pins).flatMap((pin) => {
          const pinned = entries[pin.entryId];
          return pinned && pinned.parentEntryId === entry.id
            ? [{ entry: pinned, point: pin }]
            : [];
        }),
        Object.values(state.icons),
      ),
    [state.pins, state.icons, entries, entry.id, grid],
  );
  const markers = useMemo(
    () => spots.map((spot) => ({ id: spot.id, point: spot.point, pin: spot })),
    [spots],
  );

  // Moves what a marker carried: one icon, one place, or everything on its
  // spot the tool may move. One snackbar offers to put it all back.
  const moveMarker = async (id: string, point: Point) => {
    const iconId = parseIconMarkerId(id);
    const spot = spots.find((candidate) => candidate.id === id);
    const movedEntries = !canMovePins
      ? []
      : spot
        ? spot.entries
        : iconId
          ? []
          : entries[id]
            ? [entries[id]]
            : [];
    const movedIcons = !canMoveIcons
      ? []
      : spot
        ? spot.icons
        : iconId && state.icons[iconId]
          ? [state.icons[iconId]]
          : [];
    const undoIcons = iconTool.moveIcons(
      movedIcons.map((icon) => icon.id),
      point,
    );
    const undoPins = movedEntries.length
      ? await pinTool.movePins(
          movedEntries.map((pinned) => pinned.id),
          point,
        )
      : undefined;
    if (!undoIcons && !undoPins) return;
    createInfoSnackbar(
      t("worlds.maps.pins.moved", "Moved {{name}}", {
        name: getWorldMapSpotLabel(t, movedEntries, movedIcons),
      }),
      {
        action: {
          label: t("worlds.maps.pins.undo", "Undo"),
          onClick: () => {
            undoIcons?.();
            undoPins?.();
          },
        },
      },
    );
  };

  if (state.loading)
    return <Progress label={t("worlds.maps.loading", "Loading map")} />;
  if (state.error && !map)
    return (
      <Alert tone="danger" role="alert">
        {t(
          "worlds.maps.load-error",
          "Could not load this map. Please reopen it to try again.",
        )}
      </Alert>
    );
  if (!map)
    return <WorldMapCreate entry={entry} canEdit={canEdit} onError={onError} />;

  const shownBackground = backgroundEditor.background;
  const background = shownBackground
    ? {
        url:
          WorldMapsService.getBackgroundUrl({
            ...map,
            background: shownBackground,
          }) ?? "",
        x: shownBackground.x,
        y: shownBackground.y,
        width: shownBackground.width,
      }
    : null;
  const painted = chunks.length > 0;

  const renderOptions = (inToolbar: boolean) => (
    <WorldMapOptions
      map={map}
      painted={painted}
      onError={onError}
      inToolbar={inToolbar}
    >
      <MenuSeparator />
      <MenuItem
        disabled={upload.busy}
        description={
          map.space
            ? t(
                "worlds.maps.background.replaces-space",
                "Replaces the space background",
              )
            : undefined
        }
        onClick={upload.choose}
      >
        {map.background
          ? t("worlds.maps.background.replace", "Replace background image")
          : t("worlds.maps.background.add", "Add background image")}
      </MenuItem>
      {map.background && (
        <MenuItem disabled={upload.busy} onClick={upload.remove}>
          {t("worlds.maps.background.remove", "Remove background image")}
        </MenuItem>
      )}
      <MenuItem
        disabled={upload.busy}
        description={
          map.background
            ? t(
                "worlds.maps.space.replaces-image",
                "Replaces the background image",
              )
            : undefined
        }
        onClick={() => setSpaceOpen(true)}
      >
        {map.space
          ? t("worlds.maps.space.edit", "Edit space background")
          : t("worlds.maps.space.add", "Add space background")}
      </MenuItem>
      {map.space && (
        <MenuItem onClick={() => setSpaceBackground(map, null).catch(onError)}>
          {t("worlds.maps.space.remove", "Remove space background")}
        </MenuItem>
      )}
      {grid !== "none" && (
        <MenuItem
          disabled={!painted}
          description={t("worlds.maps.clear.help", "Pins stay where they are")}
          onClick={() => setClearOpen(true)}
        >
          {t("worlds.maps.clear.confirm", "Clear map")}
        </MenuItem>
      )}
    </WorldMapOptions>
  );

  const pinTarget = pinTool.target;
  const pinPlace =
    pinTarget.type === "entry"
      ? pinTool.places.find((place) => place.entry.id === pinTarget.entryId)
      : undefined;

  // `bar` is phone paint mode's bottom bar.
  const renderToolbar = (bar: boolean) => (
    <WorldMapToolbar
      bar={bar}
      tool={tool}
      onToolChange={chooseTool}
      settings={settings}
      canPaint={grid !== "none"}
      canPin={canPin}
      canMoveBackground={
        !!(backgroundEditor.width && backgroundEditor.naturalSize)
      }
      pinIcon={
        pinPlace ? (
          // Held to the size of the other tool icons.
          <Box display="flex" width="20px" height="20px">
            <WorldMapPinIcon entry={pinPlace.entry} />
          </Box>
        ) : undefined
      }
      pinMenu={(close) => (
        <WorldMapPinMenu
          mapName={entry.name}
          places={pinTool.places}
          target={pinTool.target}
          onTargetChange={pinTool.setTarget}
          locationTypes={pinTool.locationTypes}
          onClose={close}
        />
      )}
      actions={
        grid === "none" &&
        !map.background &&
        !space && (
          <Button
            size="sm"
            variant="primary"
            loading={upload.busy}
            loadingLabel={t("worlds.maps.background.adding", "Adding image")}
            onClick={upload.choose}
          >
            {t("worlds.maps.background.add", "Add background image")}
          </Button>
        )
      }
      options={bar ? undefined : renderOptions(true)}
    />
  );

  const renderViewport = (height?: string) => (
    <WorldMapViewport
      ref={viewportRef}
      grid={grid}
      chunks={chunks}
      hexFlowers={map.hexFlowers}
      background={background}
      space={space}
      pins={markers}
      ready={!state.loading}
      height={height}
      toolActive={tool !== "pan"}
      toolMode={tool === "pin" || tool === "icon" ? "tap" : "stroke"}
      toolCursor={tool === "background" ? "move" : "crosshair"}
      keyboardTool={isPaintTool(tool) || tool === "pin" || tool === "icon"}
      describeCell={(cell) =>
        describeWorldMapCell(
          t,
          readWorldMapCell(
            useWorldMapsStore.getState().maps[entry.id] ?? state,
            cell,
          ),
        )
      }
      onToolPointer={
        tool === "background"
          ? backgroundEditor.onToolPointer
          : tool === "pin"
            ? pinTool.onToolPointer
            : tool === "icon"
              ? iconTool.onToolPointer
              : painting.onToolPointer
      }
      getHighlight={
        isPaintTool(tool)
          ? painting.getHighlight
          : tool === "pin" || tool === "icon"
            ? (cell) => [cell]
            : undefined
      }
      onPinDrop={
        canMovePins || canMoveIcons
          ? (id, point) => void moveMarker(id, point)
          : undefined
      }
      onBackgroundLoad={backgroundEditor.onBackgroundLoad}
      selectedPoints={
        tool === "pin" && pinTool.selectedId && state.pins[pinTool.selectedId]
          ? [state.pins[pinTool.selectedId]]
          : undefined
      }
      label={t("worlds.maps.label", "Map of {{name}}", { name: entry.name })}
      overlay={
        canEdit &&
        (!phone || paintMode) &&
        (isPaintTool(tool) && tool !== "path" ? (
          <WorldMapPaintPicker
            settings={settings}
            onSettingsChange={setPaintSettings}
          />
        ) : tool === "pin" ? (
          <WorldMapPinStatus
            mapName={entry.name}
            places={pinTool.places}
            target={pinTool.target}
            onRemove={pinTool.remove}
            busy={pinTool.busy}
          />
        ) : tool === "icon" && iconTool.moving ? (
          <WorldMapIconMoveStatus
            icon={iconTool.moving}
            onCancel={() => {
              iconTool.cancelMove();
              viewportRef.current?.focus();
            }}
          />
        ) : tool === "background" &&
          backgroundEditor.width &&
          backgroundEditor.naturalSize ? (
          <WorldMapBackgroundSize
            width={backgroundEditor.width}
            naturalWidth={backgroundEditor.naturalSize.width}
            onResize={backgroundEditor.resize}
          />
        ) : undefined)
      }
      renderPin={({ id, pin, screen, scale, dragging, startDrag }) =>
        pin.entries.length === 0 && pin.icons.length === 1 ? (
          <WorldMapIconMarker
            key={id}
            icon={pin.icons[0]}
            screen={screen}
            scale={scale}
            showLabel={scale >= PIN_LABEL_SCALE}
            onEdit={canMoveIcons ? iconTool.edit : undefined}
            onDragStart={canMoveIcons ? startDrag : undefined}
            dragging={dragging}
            // Icons step aside for every tool but their own and the hand.
            passThrough={tool !== "pan" && tool !== "icon"}
            focusable
          />
        ) : (
          <WorldMapPinMarker
            key={id}
            entries={pin.entries}
            icons={pin.icons}
            screen={screen}
            scale={scale}
            showLabel={scale >= PIN_LABEL_SCALE}
            navigation={navigation}
            onSelect={tool === "pin" ? pinTool.select : undefined}
            onEditIcon={canMoveIcons ? iconTool.edit : undefined}
            onDragStart={
              (pin.entries.length > 0 && canMovePins) ||
              (pin.icons.length > 0 && canMoveIcons)
                ? startDrag
                : undefined
            }
            dragging={dragging}
            // A tap with the icon tool puts an icon down, even on a place;
            // a spot of icons alone steps aside as a lone icon does.
            passThrough={
              pin.entries.length > 0
                ? isPaintTool(tool) || tool === "icon"
                : tool !== "pan" && tool !== "icon"
            }
            // The chosen place is marked only while the pin tool holds it.
            selected={
              tool === "pin" &&
              pin.entries.some((pinned) => pinned.id === pinTool.selectedId)
            }
          />
        )
      }
    />
  );

  const errorAlert = error && (
    <Alert tone="danger" role="alert" onClose={() => setError(undefined)}>
      {error}
    </Alert>
  );

  return (
    <VStack gap="2" alignItems="stretch">
      {!paintMode && errorAlert}
      {canEdit && phone && (
        <Button
          variant="primary"
          startIcon={<Icon icon={PencilSimpleIcon} />}
          onClick={() => setPaintModeOpen(true)}
          css={{ alignSelf: "flex-start" }}
        >
          {t("worlds.maps.paint-mode", "Edit map")}
        </Button>
      )}
      {!paintMode && canEdit && !phone && renderToolbar(false)}
      {!paintMode && renderViewport()}
      {/* Phones edit the map full screen, with the tools along the bottom
          where thumbs reach them. */}
      {paintMode && (
        <Dialog open fullScreenOnMobile onClose={() => setPaintModeOpen(false)}>
          <Box css={{ paddingTop: "env(safe-area-inset-top)" }}>
            <DialogHeader
              title={t("worlds.maps.paint-mode-title", "Editing {{name}}", {
                name: entry.name,
              })}
              hideClose
              actions={
                <>
                  {renderOptions(false)}
                  <Button
                    variant="primary"
                    startIcon={<Icon icon={CheckIcon} />}
                    onClick={() => setPaintModeOpen(false)}
                  >
                    {t("common.done", "Done")}
                  </Button>
                </>
              }
            />
          </Box>
          <Box paddingInline="3" paddingTop="2">
            {errorAlert}
          </Box>
          <Box flex="1" minHeight="0" paddingTop="2" display="flex">
            <Box flex="1" minWidth="0">
              {renderViewport("100%")}
            </Box>
          </Box>
          {renderToolbar(true)}
        </Dialog>
      )}
      {pinTool.dialog}
      {iconTool.dialog}
      {/* Last, as it draws nothing: a hidden first child would still take
          a gap above the toolbar. */}
      {canEdit && upload.input}
      {canEdit && (
        <WorldMapSpaceDialog
          map={map}
          open={spaceOpen}
          inherited={space}
          onClose={() => setSpaceOpen(false)}
          onError={onError}
        />
      )}
      {canEdit && (
        <WorldMapClearDialog
          entryId={entry.id}
          open={clearOpen}
          onClose={() => setClearOpen(false)}
          onError={onError}
        />
      )}
    </VStack>
  );
}
