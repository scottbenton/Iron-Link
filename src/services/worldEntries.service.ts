import { IconDefinition } from "types/Icon.type";
import { Json } from "types/supabase-generated.type";

import { byteaToUint8Array } from "lib/bytea.lib";
import { ImageCrop } from "lib/imageCrop.lib";

import { RepositoryError } from "repositories/errors/RepositoryErrors";
import {
  EditPermissions,
  ReadPermissions,
  WorldPermission,
} from "repositories/shared.types";
import { StorageRepository } from "repositories/storage.repository";
import {
  WorldEntriesRepository,
  WorldEntryDTO,
} from "repositories/worldEntries.repository";

import {
  RichTextContentService,
  RichTextContentStore,
} from "./richTextContent.service";

export interface IWorldEntry {
  id: string;
  worldId: string;
  categoryId: string;
  parentEntryId: string | null;
  name: string;
  // Avatar resolution order: imageFilename -> icon -> a template's derived
  // default -> the category's icon.
  imageFilename: string | null;
  // The part of the image the entry's icon shows; null shows its centre.
  imageCrop: ImageCrop | null;
  // What the image shows, read in its place; null when nobody described it.
  imageDescription: string | null;
  icon: IconDefinition | null;
  readPermissions: ReadPermissions;
  editPermissions: EditPermissions;
  authorId: string;
  createdAt: Date;
  updatedAt: Date;
}

// Category membership never changes, and parents move through
// setWorldEntryParent so they can be validated.
export type IWorldEntryUpdate = Partial<
  Omit<
    IWorldEntry,
    | "id"
    | "worldId"
    | "categoryId"
    | "parentEntryId"
    | "authorId"
    | "createdAt"
    | "updatedAt"
  >
>;

export interface IWorldEntryNotesContent {
  content: Uint8Array;
}

export class WorldEntriesService {
  public static listenToWorldEntries(
    uid: string | undefined,
    worldId: string,
    permission: WorldPermission,
    onWorldEntryChanges: (
      changedEntries: Record<string, IWorldEntry>,
      removedEntryIds: string[],
      replaceState: boolean,
    ) => void,
    onError: (error: RepositoryError) => void,
  ): () => void {
    return WorldEntriesRepository.listenToWorldEntries(
      uid,
      worldId,
      permission,
      (changedEntries, removedEntryIds, replaceState) =>
        onWorldEntryChanges(
          Object.fromEntries(
            Object.entries(changedEntries).map(([entryId, entry]) => [
              entryId,
              this.convertWorldEntryDTOToWorldEntry(entry),
            ]),
          ),
          removedEntryIds,
          replaceState,
        ),
      onError,
    );
  }

  public static addWorldEntry(
    uid: string,
    worldId: string,
    categoryId: string,
    name: string,
    readPermissions: ReadPermissions,
    editPermissions: EditPermissions,
    parentEntryId?: string,
  ): Promise<string> {
    return WorldEntriesRepository.addWorldEntry({
      world_id: worldId,
      category_id: categoryId,
      parent_entry_id: parentEntryId ?? null,
      name,
      author_id: uid,
      read_permissions: readPermissions,
      edit_permissions: editPermissions,
    });
  }

  public static updateWorldEntry(
    entryId: string,
    entry: IWorldEntryUpdate,
  ): Promise<void> {
    return WorldEntriesRepository.updateWorldEntry(entryId, {
      name: entry.name,
      icon:
        entry.icon === undefined ? undefined : (entry.icon as unknown as Json),
      image_filename: entry.imageFilename,
      image_description: entry.imageDescription,
      ...(entry.imageCrop === undefined
        ? {}
        : {
            image_position_x: entry.imageCrop?.position.x ?? null,
            image_position_y: entry.imageCrop?.position.y ?? null,
            image_scale: entry.imageCrop?.scale ?? null,
          }),
      read_permissions: entry.readPermissions,
      edit_permissions: entry.editPermissions,
    });
  }

  public static setWorldEntryParent(
    entryId: string,
    parentEntryId: string | null,
  ): Promise<void> {
    return WorldEntriesRepository.setWorldEntryParent(entryId, parentEntryId);
  }

  // Saves merge with the stored state; see saveMergedRichText.
  public static getWorldEntryNotesContentStore(
    entryId: string,
    getToken: () => string | undefined,
  ): RichTextContentStore {
    return RichTextContentService.createStore(
      { table: "world_entries", column: "notes_content" },
      entryId,
      getToken,
    );
  }

  public static async getWorldEntryNotesContent(
    entryId: string,
  ): Promise<IWorldEntryNotesContent> {
    const entry =
      await WorldEntriesRepository.getWorldEntryNotesContent(entryId);
    return {
      content: entry.notes_content
        ? byteaToUint8Array(entry.notes_content)
        : new Uint8Array(),
    };
  }

  public static deleteWorldEntry(entryId: string): Promise<void> {
    return WorldEntriesRepository.deleteWorldEntry(entryId);
  }

  // Removes an entry's portrait, Notes images and map background. Run before
  // the entry is deleted, because the storage policies check the entry row;
  // a refusal leaves those files for a later cleanup.
  public static async deleteWorldEntryFiles(
    worldId: string,
    entryId: string,
  ): Promise<void> {
    await Promise.allSettled([
      StorageRepository.deleteFolder(
        "world_entry_images",
        `${worldId}/${entryId}`,
      ),
      StorageRepository.deleteFolder(
        "world_map_backgrounds",
        `${worldId}/${entryId}`,
      ),
    ]);
  }

  // Both world buckets use the <worldId>/<entryId>/<filename> convention;
  // storage policies check world_role() against the first path segment.
  public static uploadWorldEntryImage(
    worldId: string,
    entryId: string,
    image: File,
  ): Promise<{ filename: string; url: string }> {
    const filename = `${new Date().getTime()}_${image.name}`;
    const renamedImage = StorageRepository.renameFile(image, filename);
    return StorageRepository.storeImage(
      "world_entry_images",
      `${worldId}/${entryId}`,
      renamedImage,
    ).then((url) => ({ filename, url }));
  }

  public static deleteWorldEntryImage(
    worldId: string,
    entryId: string,
    filename: string,
  ): Promise<void> {
    return StorageRepository.deleteImage(
      "world_entry_images",
      `${worldId}/${entryId}`,
      filename,
    );
  }

  public static getWorldEntryImageUrl(
    worldId: string,
    entryId: string,
    filename: string,
  ): string {
    return StorageRepository.getImageUrl(
      "world_entry_images",
      `${worldId}/${entryId}`,
      filename,
    );
  }

  public static uploadWorldMapBackground(
    worldId: string,
    entryId: string,
    image: File,
  ): Promise<{ filename: string; url: string }> {
    const filename = `${new Date().getTime()}_${image.name}`;
    const renamedImage = StorageRepository.renameFile(image, filename);
    return StorageRepository.storeImage(
      "world_map_backgrounds",
      `${worldId}/${entryId}`,
      renamedImage,
    ).then((url) => ({ filename, url }));
  }

  public static deleteWorldMapBackground(
    worldId: string,
    entryId: string,
    filename: string,
  ): Promise<void> {
    return StorageRepository.deleteImage(
      "world_map_backgrounds",
      `${worldId}/${entryId}`,
      filename,
    );
  }

  public static getWorldMapBackgroundUrl(
    worldId: string,
    entryId: string,
    filename: string,
  ): string {
    return StorageRepository.getImageUrl(
      "world_map_backgrounds",
      `${worldId}/${entryId}`,
      filename,
    );
  }

  private static convertWorldEntryDTOToWorldEntry(
    entry: WorldEntryDTO,
  ): IWorldEntry {
    let readPermissions: ReadPermissions;
    switch (entry.read_permissions) {
      case "only_author":
        readPermissions = ReadPermissions.OnlyAuthor;
        break;
      case "only_guides":
        readPermissions = ReadPermissions.OnlyGuides;
        break;
      case "all_players":
        readPermissions = ReadPermissions.AllPlayers;
        break;
      case "guides_and_author":
        readPermissions = ReadPermissions.GuidesAndAuthor;
        break;
      case "public":
        readPermissions = ReadPermissions.Public;
        break;
      default:
        readPermissions = ReadPermissions.OnlyAuthor;
    }
    let editPermissions: EditPermissions;
    switch (entry.edit_permissions) {
      case "only_author":
        editPermissions = EditPermissions.OnlyAuthor;
        break;
      case "only_guides":
        editPermissions = EditPermissions.OnlyGuides;
        break;
      case "guides_and_author":
        editPermissions = EditPermissions.GuidesAndAuthor;
        break;
      case "all_players":
        editPermissions = EditPermissions.AllPlayers;
        break;
      default:
        editPermissions = EditPermissions.OnlyAuthor;
    }

    return {
      id: entry.id,
      worldId: entry.world_id,
      categoryId: entry.category_id,
      parentEntryId: entry.parent_entry_id,
      name: entry.name,
      imageFilename: entry.image_filename,
      imageCrop:
        entry.image_position_x === null ||
        entry.image_position_y === null ||
        entry.image_scale === null
          ? null
          : {
              position: {
                x: entry.image_position_x,
                y: entry.image_position_y,
              },
              scale: entry.image_scale,
            },
      imageDescription: entry.image_description ?? null,
      icon: (entry.icon as unknown as IconDefinition) ?? null,
      readPermissions,
      editPermissions,
      authorId: entry.author_id,
      createdAt: new Date(entry.created_at),
      updatedAt: new Date(entry.updated_at),
    };
  }
}
