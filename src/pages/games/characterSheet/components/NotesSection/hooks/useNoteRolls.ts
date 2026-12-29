import { useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";

import { useSnackbar } from "providers/SnackbarProvider";

import {
  type MoveChoice,
  type NoteRolls,
  type RollCatalog,
  buildRollCatalog,
} from "components/RichTextEditor/SlashCommandExtension";
import { extractRollOptions } from "components/datasworn/Move/RollOptions/extractRollOptions";
import { getActionRollOptions } from "components/datasworn/Move/RollOptions/getActionRollOptions";
import { getRollableCharacters } from "components/datasworn/Move/RollOptions/getRollableCharacters";

import { useCharacterIdOptional } from "pages/games/characterSheet/hooks/useCharacterId";
import { useGameId } from "pages/games/gamePageLayout/hooks/useGameId";
import { useGamePermissions } from "pages/games/gamePageLayout/hooks/usePermissions";
import { useRollOracleAndAddToLog } from "pages/games/hooks/useRollOracleAndAddToLog";
import { useRollStatAndAddToLog } from "pages/games/hooks/useRollStatAndAddToLog";

import { useAssetsStore } from "stores/assets.store";
import { useUID } from "stores/auth.store";
import {
  useDataswornTreeStore,
  useMoves,
  useOracles,
} from "stores/dataswornTree.store";
import { GamePermission, useGameStore } from "stores/game.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";
import { useNotesStore } from "stores/notes.store";

import { askTheOracleCollection } from "data/askTheOracle";

import { filterObject } from "lib/filterObject";

import { GameType } from "repositories/game.repository";
import { ReadPermissions } from "repositories/shared.types";

/**
 * What the open note can roll from its text: the game's moves, for the
 * characters this person rolls for, and its oracles. The returned function
 * is stable and reads the latest of each when it is called.
 */
export function useNoteRolls(noteId: string): () => NoteRolls {
  const { t } = useTranslation();
  const { error } = useSnackbar();
  const uid = useUID();
  const gameId = useGameId();
  const sheetCharacterId = useCharacterIdOptional();
  const { gameType, gamePermission } = useGamePermissions();
  const rollStat = useRollStatAndAddToLog();
  const rollOracle = useRollOracleAndAddToLog();
  const { rootMoveCategories, moveCategoryMap, moveMap } = useMoves();
  const { rootOracleCollections, oracleCollectionMap } = useOracles();

  const catalog = useRef<{ sources: unknown[]; built: RollCatalog }>(null);

  // A Guide's rolls follow the note: while no player can read it, they
  // don't see its rolls in the Game Log either.
  const hiddenNote = useNotesStore((store) => {
    const note = store.noteState.notes[noteId];
    if (!note) return false;
    return (
      note.readPermissions === ReadPermissions.OnlyAuthor ||
      note.readPermissions === ReadPermissions.OnlyGuides ||
      (note.readPermissions === ReadPermissions.GuidesAndAuthor &&
        note.creator === uid)
    );
  });
  const canHide =
    gameType === GameType.Guided && gamePermission === GamePermission.Guide;

  const reportFailure = () =>
    error(
      t(
        "notes.slash.save-failed",
        "This roll couldn't be saved to the Game Log, so it wasn't added to the note.",
      ),
    );

  const rolls: NoteRolls = {
    getCatalog: () => {
      const { activeRules } = useDataswornTreeStore.getState();
      const sources = [
        activeRules,
        rootMoveCategories,
        moveCategoryMap,
        rootOracleCollections,
        oracleCollectionMap,
      ];
      const current = catalog.current;
      if (current && sources.every((s, i) => s === current.sources[i])) {
        return current.built;
      }
      const built = buildRollCatalog({
        tree: activeRules,
        rootMoveCategories,
        moveCategoryMap,
        rootOracleCollections,
        oracleCollectionMap,
        askTheOracle: askTheOracleCollection,
      });
      catalog.current = { sources, built };
      return built;
    },

    getMoveChoices: (moveId) => {
      const move = moveMap[moveId];
      if (!move) return [];
      const { activeRules, statRules, conditionMeterRules } =
        useDataswornTreeStore.getState();
      const { game, gamePermissions } = useGameStore.getState();
      const { assets } = useAssetsStore.getState();
      const characters = getRollableCharacters({
        characters: useGameCharactersStore.getState().characters,
        uid,
        gamePermission: gamePermissions,
        sheetCharacterId,
      });
      const gameAssets = filterObject(
        assets,
        (asset) => asset.gameId === gameId,
      );
      const characterAssets = Object.fromEntries(
        Object.keys(characters).map((id) => [
          id,
          filterObject(assets, (asset) => asset.characterId === id),
        ]),
      );
      const options = extractRollOptions(
        move,
        gameAssets,
        characters,
        characterAssets,
        activeRules,
      ).character;
      return Object.entries(options).flatMap(([characterId, { actionRolls }]) =>
        getActionRollOptions(
          actionRolls,
          {
            character: characters[characterId],
            assets: { ...characterAssets[characterId], ...gameAssets },
            gameConditionMeters: game?.conditionMeters ?? {},
            stats: statRules,
            conditionMeters: conditionMeterRules,
            tree: activeRules,
          },
          t,
        ).map(
          (option): MoveChoice => ({
            characterId,
            characterName: characters[characterId].name,
            adds: characters[characterId].adds ?? 0,
            option,
          }),
        ),
      );
    },

    rollMove: (moveId, choice, { hidden, onSaved }) => {
      const { characterId, option, adds } = choice;
      rollStat({
        statId: option.statId,
        statLabel: option.rollLabel,
        statModifier: option.value,
        moveId,
        adds,
        momentum:
          useGameCharactersStore.getState().characters[characterId]?.momentum ??
          0,
        characterId,
        guidesOnly: canHide && (hidden || hiddenNote),
        onSaved,
        onSaveFailed: reportFailure,
      });
    },

    rollOracle: (oracleId, { hidden, onSaved }) =>
      !!rollOracle(oracleId, canHide && (hidden || hiddenNote), {
        onSaved,
        onSaveFailed: reportFailure,
      }).result,
  };
  // Read when a command runs, so the editor needn't be made again.
  const latest = useRef(rolls);
  latest.current = rolls;
  return useCallback(() => latest.current, []);
}
