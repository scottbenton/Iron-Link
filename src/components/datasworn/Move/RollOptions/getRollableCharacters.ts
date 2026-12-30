import { getCharacterAccess } from "stores/characterAccess";
import type { GamePermission } from "stores/game.store";

import type { ICharacter } from "services/character.service";

import type { CharacterRollOptionState } from "./common.types";

/**
 * The characters this person rolls for. Off a sheet, their own. On a sheet,
 * that character whenever they can edit it, including one shared with them.
 */
export function getRollableCharacters(params: {
  characters: Record<string, ICharacter>;
  uid: string | undefined;
  gamePermission: GamePermission | null;
  sheetCharacterId: string | undefined;
}): Record<string, CharacterRollOptionState> {
  const { characters, uid, gamePermission, sheetCharacterId } = params;
  const rollable: Record<string, CharacterRollOptionState> = {};
  Object.entries(characters).forEach(([characterId, character]) => {
    const canRoll = sheetCharacterId
      ? characterId === sheetCharacterId &&
        getCharacterAccess({
          uid,
          ownerId: character?.uid,
          editPermissions: character?.editPermissions,
          gamePermission,
        }).canEdit
      : !!uid && uid === character?.uid;
    if (canRoll) {
      rollable[characterId] = {
        name: character?.name,
        stats: character?.stats,
        conditionMeters: character?.conditionMeters,
        adds: character.adds,
        momentum: character.momentum,
        specialTracks: character?.specialTracks,
      };
    }
  });
  return rollable;
}
