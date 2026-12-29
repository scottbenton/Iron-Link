import { TFunction } from "i18next";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import {
  createInfoSnackbar,
  reportCaughtError,
} from "providers/SnackbarProvider";

import { useDataswornTreeStore } from "stores/dataswornTree.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";
import { useWorldEntryBondsStore } from "stores/worldEntryBonds.store";

import { TICKS_PER_BOX } from "lib/progressTrack.lib";
import { getSpecialTrackTicks, toSpecialTrack } from "lib/specialTracks.lib";
import {
  CONNECTION_BOND_REWARD_TICKS,
  IRONLANDS_BOND_TICKS,
  WorldBondMechanics,
} from "lib/worldBonds.lib";

import {
  IWorldConnectionNew,
  IWorldConnectionUpdate,
  IWorldEntryBondKey,
  IWorldEntryConnection,
} from "services/worldEntryBonds.service";

import type { WorldBondCharacter } from "./useWorldBondCharacters";
import { formatNames } from "./worldBondLabels";

// Changes characters' bonds, keeping their Bonds track in step: forming an
// Ironlands bond marks a tick, and a connection becoming a bond marks its
// rank's reward for everyone who shares it. Each such change says what it
// marked; unchecking the bond takes the ticks off again.
export function useWorldBondActions(mechanics: WorldBondMechanics | null) {
  const { t } = useTranslation();
  const addBondToStore = useWorldEntryBondsStore((store) => store.addBond);
  const removeBondFromStore = useWorldEntryBondsStore(
    (store) => store.removeBond,
  );
  const addConnectionToStore = useWorldEntryBondsStore(
    (store) => store.addConnection,
  );
  const updateConnectionInStore = useWorldEntryBondsStore(
    (store) => store.updateConnection,
  );
  const removeConnectionFromStore = useWorldEntryBondsStore(
    (store) => store.removeConnection,
  );
  const updateSpecialTrack = useGameCharactersStore(
    (store) => store.updateSpecialTrack,
  );

  // "bonds" reads "Bonds" inside a sentence, as the track is named.
  const rawTrackLabel = mechanics?.trackLabel ?? "";
  const trackLabel =
    rawTrackLabel.charAt(0).toUpperCase() + rawTrackLabel.slice(1);

  // Moves the character's Bonds track by `delta` ticks and says whether it
  // moved.
  const markTrack = useCallback(
    async (characterId: string, delta: number) => {
      if (!mechanics?.trackKey) return false;
      const trackKey = mechanics.trackKey;
      const character =
        useGameCharactersStore.getState().characters[characterId];
      if (!character) return false;
      const rule = useDataswornTreeStore.getState().specialTrackRules[trackKey];
      const before = getSpecialTrackTicks(
        character.specialTracks[trackKey],
        rule,
      );
      const after = toSpecialTrack(before + delta, rule);
      if (getSpecialTrackTicks(after, rule) === before) return false;
      await updateSpecialTrack(characterId, trackKey, after);
      return true;
    },
    [mechanics, updateSpecialTrack],
  );

  // Ironlands: turns a bond on or off, with a tick on the Bonds track.
  const setBond = useCallback(
    async (key: IWorldEntryBondKey, bonded: boolean) => {
      try {
        if (bonded) await addBondToStore(key);
        else await removeBondFromStore(key);
        const marked = await markTrack(
          key.characterId,
          bonded ? IRONLANDS_BOND_TICKS : -IRONLANDS_BOND_TICKS,
        );
        const name = getName(key.characterId);
        const message = bonded
          ? marked
            ? t(
                "worlds.bonds.bond-marked",
                "Marked a tick on {{name}}'s {{track}} track",
                { name, track: trackLabel },
              )
            : t("worlds.bonds.bond-added", "{{name}} formed a bond", { name })
          : marked
            ? t(
                "worlds.bonds.bond-unmarked",
                "Removed a tick from {{name}}'s {{track}} track",
                { name, track: trackLabel },
              )
            : t("worlds.bonds.bond-removed", "{{name}} cleared a bond", {
                name,
              });
        createInfoSnackbar(message);
      } catch (error) {
        reportCaughtError(error);
      }
    },
    [addBondToStore, removeBondFromStore, markTrack, t, trackLabel],
  );

  // A connection becoming a bond marks its rank's reward on the track of
  // every character who shares it and whom this person may edit; anyone
  // else is told to mark their own.
  const setBonded = useCallback(
    async (
      connection: IWorldEntryConnection,
      members: WorldBondCharacter[],
      bonded: boolean,
    ) => {
      try {
        await updateConnectionInStore(connection.id, { bonded });
        const reward = CONNECTION_BOND_REWARD_TICKS[connection.rank] ?? 0;
        const amount = formatTicks(reward, t);
        const marked: WorldBondCharacter[] = [];
        for (const member of members.filter((member) => member.canEdit)) {
          if (await markTrack(member.id, bonded ? reward : -reward)) {
            marked.push(member);
          }
        }
        const others = members.filter((member) => !member.canEdit);
        const parts: string[] = [];
        if (marked.length > 0) {
          const names = formatNames(
            marked.map((member) => member.name),
            t,
          );
          parts.push(
            bonded
              ? t(
                  "worlds.bonds.reward-marked",
                  "Marked {{amount}} on {{names}}'s {{track}} tracks.",
                  {
                    amount,
                    names,
                    track: trackLabel,
                    count: marked.length,
                    defaultValue_one:
                      "Marked {{amount}} on {{names}}'s {{track}} track.",
                  },
                )
              : t(
                  "worlds.bonds.reward-unmarked",
                  "Removed {{amount}} from {{names}}'s {{track}} tracks.",
                  {
                    amount,
                    names,
                    track: trackLabel,
                    count: marked.length,
                    defaultValue_one:
                      "Removed {{amount}} from {{names}}'s {{track}} track.",
                  },
                ),
          );
        } else if (bonded && !mechanics?.trackKey) {
          // Rules without a bonds track: say what to mark by hand.
          parts.push(
            t(
              "worlds.bonds.reward-reminder",
              "Now a bond. Mark {{amount}} on your legacy track.",
              { amount },
            ),
          );
        }
        if (bonded && others.length > 0) {
          parts.push(
            t(
              "worlds.bonds.reward-others",
              "{{names}} should mark {{amount}} too.",
              {
                names: formatNames(
                  others.map((member) => member.name),
                  t,
                ),
                amount,
              },
            ),
          );
        }
        if (parts.length === 0) return;
        createInfoSnackbar(parts.join(" "));
      } catch (error) {
        reportCaughtError(error);
      }
    },
    [updateConnectionInStore, markTrack, t, trackLabel, mechanics],
  );

  const makeConnection = useCallback(
    (connection: IWorldConnectionNew) =>
      addConnectionToStore(connection).catch(reportCaughtError),
    [addConnectionToStore],
  );

  // Sharing with the party, or keeping it for one character, is a change of
  // whose it is.
  const updateConnection = useCallback(
    (connectionId: string, update: IWorldConnectionUpdate) =>
      updateConnectionInStore(connectionId, update).catch(reportCaughtError),
    [updateConnectionInStore],
  );

  const removeConnection = useCallback(
    (connectionId: string) =>
      removeConnectionFromStore(connectionId).catch(reportCaughtError),
    [removeConnectionFromStore],
  );

  return {
    setBond,
    setBonded,
    makeConnection,
    updateConnection,
    removeConnection,
  };
}

function getName(characterId: string) {
  return useGameCharactersStore.getState().characters[characterId]?.name ?? "";
}

// "2 ticks", "3 boxes": whole boxes read as boxes.
export function formatTicks(ticks: number, t: TFunction): string {
  return ticks % TICKS_PER_BOX === 0
    ? t("worlds.bonds.boxes", "{{count}} boxes", {
        count: ticks / TICKS_PER_BOX,
        defaultValue_one: "a box",
      })
    : t("worlds.bonds.ticks", "{{count}} ticks", {
        count: ticks,
        defaultValue_one: "a tick",
      });
}
