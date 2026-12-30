import { Enums, Json } from "types/supabase-generated.type";

import {
  CharacterDTO,
  CharacterEditPermissions,
  CharacterRepository,
  StatsMap,
} from "repositories/character.repository";
import { RepositoryError } from "repositories/errors/RepositoryErrors";
import { ColorScheme, SpecialTrack } from "repositories/shared.types";

export type ICharacter = {
  id: string;
  uid: string;
  gameId: string | null;

  name: string;
  stats: StatsMap;
  conditionMeters: Record<string, number>; // Health, Sprit, Supply, etc.

  /** A key of the rules' position states, or null out of combat. */
  position: string | null;
  momentum: number;

  specialTracks: Record<string, SpecialTrack>; // Bonds, Quests, Discoveries, etc.

  debilities: Record<string, boolean>;
  adds: number;

  profileImage: {
    filename: string;
    position: {
      x: number;
      y: number;
    };
    scale: number;
  } | null;

  unspentExperience: number;
  colorScheme: ColorScheme | null;
  editPermissions: CharacterEditPermissions;
};

type StoredInitiative = Enums<"character_initiative_status">;

/** The position a stored initiative stands for. */
function getPositionStateKey(status: StoredInitiative): string | null {
  switch (status) {
    case "has_initiative":
      return "proactive";
    case "no_initiative":
      return "reactive";
    case "out_of_combat":
      return null;
  }
}

// A tab open on the previous build reads this instead of the position.
function getInitiativeStatus(position: string | null): StoredInitiative {
  if (position === null) return "out_of_combat";
  return position === "proactive" ? "has_initiative" : "no_initiative";
}

export class CharacterService {
  public static async getCharacter(characterId: string): Promise<ICharacter> {
    return CharacterService.convertCharacterDTOToCharacter(
      await CharacterRepository.getCharacter(characterId),
    );
  }

  private static convertCharacterDTOToCharacter(
    characterDTO: CharacterDTO,
  ): ICharacter {
    let colorScheme: ColorScheme | null = null;
    if (characterDTO.color_scheme) {
      if (
        Object.values(ColorScheme).includes(
          characterDTO.color_scheme as ColorScheme,
        )
      ) {
        colorScheme = characterDTO.color_scheme as ColorScheme;
      }
    }

    let editPermissions: CharacterEditPermissions;
    switch (characterDTO.edit_permissions) {
      case "only_owner":
        editPermissions = CharacterEditPermissions.OnlyOwner;
        break;
      case "guides_and_owner":
        editPermissions = CharacterEditPermissions.GuidesAndOwner;
        break;
      case "all_players":
        editPermissions = CharacterEditPermissions.AllPlayers;
        break;
    }

    return {
      id: characterDTO.id,
      uid: characterDTO.uid,
      gameId: characterDTO.game_id,
      name: characterDTO.name,
      stats: characterDTO.stat_values as Record<string, number>,
      conditionMeters: characterDTO.condition_meter_values as Record<
        string,
        number
      >,
      specialTracks: characterDTO.special_track_values as unknown as Record<
        string,
        SpecialTrack
      >,
      momentum: characterDTO.momentum,
      position:
        characterDTO.position_state === undefined
          ? getPositionStateKey(characterDTO.initiative_status)
          : characterDTO.position_state,
      debilities: characterDTO.impact_values as Record<string, boolean>,
      adds: characterDTO.adds,
      unspentExperience: characterDTO.unspent_experience,
      colorScheme,
      editPermissions,
      profileImage: characterDTO.portrait_filename
        ? {
            filename: characterDTO.portrait_filename,
            position: {
              x: characterDTO.portrait_position_x ?? 0,
              y: characterDTO.portrait_position_y ?? 0,
            },
            scale: characterDTO.portrait_scale ?? 1,
          }
        : null,
    };
  }

  public static async getCharactersInGames(
    gameIds: string[],
  ): Promise<Record<string, ICharacter>> {
    const characterDTOs =
      await CharacterRepository.getCharactersInGames(gameIds);
    return Object.fromEntries(
      Object.entries(characterDTOs).map(([characterId, characterDTO]) => [
        characterId,
        this.convertCharacterDTOToCharacter(characterDTO),
      ]),
    );
  }

  public static listenToGameCharacters(
    gameId: string,
    onCharacterChanges: (
      changedCharacters: Record<string, ICharacter>,
      removedCharacterIds: string[],
      replaceState: boolean,
    ) => void,
    onError: (error: RepositoryError) => void,
  ): () => void {
    return CharacterRepository.listenToGameCharacters(
      gameId,
      (changedCharacters, removedCharacterIds, replaceState) => {
        onCharacterChanges(
          Object.fromEntries(
            Object.entries(changedCharacters).map(
              ([characterId, characterDTO]) => [
                characterId,
                this.convertCharacterDTOToCharacter(characterDTO),
              ],
            ),
          ),
          removedCharacterIds,
          replaceState,
        );
      },
      onError,
    );
  }

  public static getCharacterPortraitURL(
    characterId: string,
    filename: string,
  ): string {
    return CharacterRepository.getCharacterImageLink(characterId, filename);
  }

  public static async createCharacterAndAddToGame(params: {
    uid: string;
    gameId: string;
    name: string;
    stats: Record<string, number>;
    /** The rules' starting momentum, when they have one. */
    momentum?: number;
    profileImage: {
      image: File | null;
      position: {
        x: number;
        y: number;
      };
      scale: number;
    };
  }): Promise<string> {
    const { uid, gameId, name, stats, momentum, profileImage } = params;

    const characterId = await CharacterRepository.createCharacter({
      uid,
      game_id: gameId,
      name,
      stat_values: stats,
      momentum,

      portrait_filename: profileImage.image ? profileImage.image.name : null,
      portrait_position_x: profileImage.position.x,
      portrait_position_y: profileImage.position.y,
      portrait_scale: profileImage.scale,
    });
    if (profileImage.image) {
      try {
        await CharacterRepository.uploadCharacterImage(
          characterId,
          profileImage.image,
        );
      } catch (e) {
        console.error("Failed to upload portrait:", e);
      }
    }

    return characterId;
  }

  public static async removeCharacterPortrait(
    characterId: string,
    filename: string,
  ): Promise<void> {
    const promises: Promise<unknown>[] = [];
    promises.push(
      CharacterRepository.updateCharacter(characterId, {
        portrait_filename: null,
      }),
    );
    promises.push(
      CharacterRepository.deleteCharacterPortrait(characterId, filename),
    );
    await Promise.all(promises);
  }

  public static async updateCharacterName(characterId: string, name: string) {
    return CharacterRepository.updateCharacter(characterId, { name });
  }

  public static async updateCharacterPortrait(
    characterId: string,
    scale: number,
    position: { x: number; y: number },
    oldFilename?: string,
    newPortrait?: File,
  ) {
    const promises: Promise<unknown>[] = [];
    if (oldFilename) {
      promises.push(
        CharacterRepository.deleteCharacterPortrait(characterId, oldFilename),
      );
    }
    if (newPortrait) {
      promises.push(
        CharacterRepository.uploadCharacterImage(characterId, newPortrait),
      );
    }

    promises.push(
      CharacterRepository.updateCharacter(
        characterId,
        newPortrait
          ? {
              portrait_filename: newPortrait.name,
              portrait_position_x: position.x,
              portrait_position_y: position.y,
              portrait_scale: scale,
            }
          : {
              portrait_position_x: position.x,
              portrait_position_y: position.y,
              portrait_scale: scale,
            },
      ),
    );
    await Promise.all(promises);
  }

  public static async updateCharacterStats(
    characterId: string,
    stats: Record<string, number>,
  ) {
    return CharacterRepository.updateCharacter(characterId, {
      stat_values: stats,
    });
  }

  public static async updateCharacterColorScheme(
    characterId: string,
    colorScheme: ColorScheme | null,
  ) {
    return CharacterRepository.updateCharacter(characterId, {
      color_scheme: colorScheme,
    });
  }

  public static async updateCharacterEditPermissions(
    characterId: string,
    editPermissions: CharacterEditPermissions,
  ) {
    return CharacterRepository.updateCharacter(characterId, {
      edit_permissions: editPermissions,
    });
  }

  public static async updateCharacterPosition(
    characterId: string,
    position: string | null,
  ) {
    return CharacterRepository.updateCharacter(characterId, {
      position_state: position,
      initiative_status: getInitiativeStatus(position),
    });
  }

  public static async updateAdds(
    characterId: string,
    adds: number,
  ): Promise<void> {
    return CharacterRepository.updateCharacter(characterId, { adds });
  }

  public static updateConditionMeters(
    characterId: string,
    conditionMeters: Record<string, number>,
  ): Promise<void> {
    return CharacterRepository.updateCharacter(characterId, {
      condition_meter_values: conditionMeters,
    });
  }

  public static updateMomentum(
    characterId: string,
    momentum: number,
  ): Promise<void> {
    return CharacterRepository.updateCharacter(characterId, { momentum });
  }

  public static updateImpacts(
    characterId: string,
    impacts: Record<string, boolean>,
  ): Promise<void> {
    return CharacterRepository.updateCharacter(characterId, {
      impact_values: impacts,
    });
  }

  public static updateSpecialTracks(
    characterId: string,
    specialTracks: Record<string, SpecialTrack>,
  ): Promise<void> {
    return CharacterRepository.updateCharacter(characterId, {
      special_track_values: specialTracks as unknown as Json,
    });
  }

  public static updateExperience(
    characterId: string,
    experience: number,
  ): Promise<void> {
    return CharacterRepository.updateCharacter(characterId, {
      unspent_experience: experience,
    });
  }

  public static async deleteCharacter(characterId: string): Promise<void> {
    return CharacterRepository.deleteCharacter(characterId);
  }
}
