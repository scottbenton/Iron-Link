import { IconColors, RequiredIconDefinition } from "types/Icon.type";
import { Json } from "types/supabase-generated.type";

import {
  SpaceBackground,
  parseGeneratedPlanet,
  parseSpaceBackground,
} from "lib/pixelArt/pixelArtSettings";
import {
  WorldMapCell,
  WorldMapChunk,
  isWorldMapCell,
} from "lib/worldMap/chunks";
import { WorldMapGrid } from "lib/worldMap/grid";

import { RepositoryError } from "repositories/errors/RepositoryErrors";
import {
  WorldMapChunkDTO,
  WorldMapDTO,
  WorldMapIconDTO,
  WorldMapPinDTO,
  WorldMapsRepository,
} from "repositories/worldMaps.repository";

import { WorldEntriesService } from "./worldEntries.service";

export interface IWorldMapBackground {
  filename: string;
  // Top left corner and width in map units; the height follows the image.
  x: number;
  y: number;
  width: number | null;
}

export interface IWorldMap {
  entryId: string;
  worldId: string;
  grid: WorldMapGrid;
  hexFlowers: boolean;
  background: IWorldMapBackground | null;
  // Generated stars and nebulae behind the map, in place of an image. A map
  // has one or the other.
  space: SpaceBackground | null;
}

export interface IWorldMapPin {
  entryId: string;
  mapEntryId: string;
  x: number;
  y: number;
}

// An icon placed straight on a map, with no entry behind it.
export interface IWorldMapIcon {
  id: string;
  mapEntryId: string;
  x: number;
  y: number;
  icon: RequiredIconDefinition;
  label: string | null;
}

export type IWorldMapUpdate = Partial<
  Pick<IWorldMap, "grid" | "hexFlowers" | "background" | "space">
>;

const ICON_COLORS = Object.values(IconColors) as string[];

const GRIDS: WorldMapGrid[] = ["hex_pointy", "hex_flat", "square", "none"];

export class WorldMapsService {
  public static listenToWorldMap(
    entryId: string,
    onMap: (map: IWorldMap | null) => void,
    onError: (error: RepositoryError) => void,
  ): () => void {
    return WorldMapsRepository.listenToWorldMap(
      entryId,
      (map) => onMap(map ? this.convertMap(map) : null),
      onError,
    );
  }

  public static listenToWorldMapChunks(
    entryId: string,
    onChunks: (chunks: WorldMapChunk[], replaceState: boolean) => void,
    onError: (error: RepositoryError) => void,
  ): () => void {
    return WorldMapsRepository.listenToWorldMapChunks(
      entryId,
      (chunks, replaceState) =>
        onChunks(chunks.map(this.convertChunk), replaceState),
      onError,
    );
  }

  public static listenToWorldMapPins(
    entryId: string,
    onPins: (
      changed: IWorldMapPin[],
      removedEntryIds: string[],
      replaceState: boolean,
    ) => void,
    onError: (error: RepositoryError) => void,
  ): () => void {
    return WorldMapsRepository.listenToWorldMapPins(
      entryId,
      (changed, removed, replaceState) =>
        onPins(changed.map(this.convertPin), removed, replaceState),
      onError,
    );
  }

  public static listenToWorldMapIcons(
    entryId: string,
    onIcons: (
      changed: IWorldMapIcon[],
      removedIds: string[],
      replaceState: boolean,
    ) => void,
    onError: (error: RepositoryError) => void,
  ): () => void {
    return WorldMapsRepository.listenToWorldMapIcons(
      entryId,
      (changed, removed, replaceState) =>
        onIcons(changed.map(this.convertIcon), removed, replaceState),
      onError,
    );
  }

  public static createWorldMap(
    worldId: string,
    entryId: string,
    grid: WorldMapGrid,
  ): Promise<IWorldMap> {
    return WorldMapsRepository.createWorldMap({
      entry_id: entryId,
      world_id: worldId,
      grid,
    }).then((map) => this.convertMap(map));
  }

  public static updateWorldMap(
    entryId: string,
    update: IWorldMapUpdate,
  ): Promise<IWorldMap> {
    return WorldMapsRepository.updateWorldMap(entryId, {
      grid: update.grid,
      hex_flowers: update.hexFlowers,
      ...(update.background === undefined
        ? {}
        : update.background === null
          ? { background_filename: null, background_width: null }
          : {
              background_filename: update.background.filename,
              background_x: update.background.x,
              background_y: update.background.y,
              background_width: update.background.width,
            }),
      // Space takes the image's place, so setting it clears the image.
      ...(update.space === undefined
        ? {}
        : update.space === null
          ? { background_space: null }
          : {
              background_space: update.space as unknown as Json,
              background_filename: null,
              background_width: null,
            }),
    }).then((map) => this.convertMap(map));
  }

  public static paintCells(
    entryId: string,
    cells: Record<string, WorldMapCell | null>,
  ): Promise<WorldMapChunk[]> {
    return WorldMapsRepository.paintCells(
      entryId,
      cells as unknown as Record<string, Json>,
    ).then((chunks) => chunks.map(this.convertChunk));
  }

  public static clearCells(entryId: string): Promise<WorldMapChunk[]> {
    return WorldMapsRepository.clearCells(entryId).then((chunks) =>
      chunks.map(this.convertChunk),
    );
  }

  public static setPin(pin: IWorldMapPin): Promise<void> {
    return WorldMapsRepository.setPin({
      pinned_entry_id: pin.entryId,
      entry_id: pin.mapEntryId,
      x: pin.x,
      y: pin.y,
    });
  }

  public static removePin(pinnedEntryId: string): Promise<void> {
    return WorldMapsRepository.removePin(pinnedEntryId);
  }

  public static createIcon(icon: IWorldMapIcon): Promise<void> {
    return WorldMapsRepository.createIcon({
      id: icon.id,
      entry_id: icon.mapEntryId,
      x: icon.x,
      y: icon.y,
      icon_key: icon.icon.key,
      icon_color: icon.icon.color,
      icon_generated: (icon.icon.generated ?? null) as Json | null,
      label: icon.label,
    });
  }

  // Moves, restyles or relabels an icon; it stays on its map.
  public static updateIcon(icon: IWorldMapIcon): Promise<void> {
    return WorldMapsRepository.updateIcon(icon.id, {
      x: icon.x,
      y: icon.y,
      icon_key: icon.icon.key,
      icon_color: icon.icon.color,
      icon_generated: (icon.icon.generated ?? null) as Json | null,
      label: icon.label,
    });
  }

  public static removeIcon(id: string): Promise<void> {
    return WorldMapsRepository.removeIcon(id);
  }

  public static getBackgroundUrl(map: IWorldMap): string | null {
    if (!map.background) return null;
    return WorldEntriesService.getWorldMapBackgroundUrl(
      map.worldId,
      map.entryId,
      map.background.filename,
    );
  }

  private static convertMap(map: WorldMapDTO): IWorldMap {
    return {
      entryId: map.entry_id,
      worldId: map.world_id,
      grid: GRIDS.includes(map.grid as WorldMapGrid)
        ? (map.grid as WorldMapGrid)
        : "none",
      hexFlowers: map.hex_flowers,
      background: map.background_filename
        ? {
            filename: map.background_filename,
            x: map.background_x,
            y: map.background_y,
            width: map.background_width,
          }
        : null,
      space: map.background_filename
        ? null
        : parseSpaceBackground(map.background_space),
    };
  }

  // Cells this build cannot read are left out rather than breaking the map.
  private static convertChunk(chunk: WorldMapChunkDTO): WorldMapChunk {
    const cells: Record<string, WorldMapCell> = {};
    if (chunk.cells && typeof chunk.cells === "object") {
      Object.entries(chunk.cells).forEach(([key, cell]) => {
        if (isWorldMapCell(cell)) cells[key] = cell;
      });
    }
    return {
      x: chunk.chunk_x,
      y: chunk.chunk_y,
      cells,
      version: chunk.version,
    };
  }

  private static convertPin(pin: WorldMapPinDTO): IWorldMapPin {
    return {
      entryId: pin.pinned_entry_id,
      mapEntryId: pin.entry_id,
      x: pin.x,
      y: pin.y,
    };
  }

  // A colour this build does not know shows as grey, and a planet it
  // cannot read as its glyph.
  private static convertIcon(icon: WorldMapIconDTO): IWorldMapIcon {
    const generated = parseGeneratedPlanet(icon.icon_generated);
    return {
      id: icon.id,
      mapEntryId: icon.entry_id,
      x: icon.x,
      y: icon.y,
      icon: {
        key: icon.icon_key,
        color: ICON_COLORS.includes(icon.icon_color)
          ? (icon.icon_color as IconColors)
          : IconColors.Grey,
        ...(generated && { generated }),
      },
      label: icon.label,
    };
  }
}
