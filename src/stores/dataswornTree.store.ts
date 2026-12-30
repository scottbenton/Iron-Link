import { Datasworn } from "@datasworn-community/core";
import deepEqual from "fast-deep-equal";
import { useMemo } from "react";
import { immer } from "zustand/middleware/immer";
import { createWithEqualityFn } from "zustand/traditional";

import { useActiveAssetMoveCategories } from "components/datasworn/hooks/useActiveAssetMoveCategories";
import { useActiveAssetOracleCollections } from "components/datasworn/hooks/useActiveAssetOracleCollections";

import { ironLinkAskTheOracleRulesPackage } from "data/askTheOracle";

import { sortRulesPackages } from "lib/expansionDependencies";

import { PlaysetConfig } from "repositories/game.repository";

import { parseChallengeRankRules } from "./dataswornTreeHelpers/challengeRankRules";
import { parseConditionMeterRules } from "./dataswornTreeHelpers/conditionMetersRules";
import { parseImpactRules } from "./dataswornTreeHelpers/impactRules";
import { parseMomentumRule } from "./dataswornTreeHelpers/momentumRule";
import {
  RootCollections,
  parseCollectionsIntoMaps,
} from "./dataswornTreeHelpers/parseCollectionsIntoMaps";
import { parsePositionRule } from "./dataswornTreeHelpers/positionRule";
import { parseSpecialTrackRules } from "./dataswornTreeHelpers/specialTrackRules";
import { parseStatRules } from "./dataswornTreeHelpers/statRules";
import { parseTrackRules } from "./dataswornTreeHelpers/trackRules";

export type CollectionMap<T> = {
  [rulesetKey: string]: {
    title: string;
    collections: Record<string, T>;
  };
};
export type AssetCollectionMap = Record<string, Datasworn.AssetCollection>;
export type AssetMap = Record<string, Datasworn.Asset>;
export type RootAssetCollections = RootCollections;
export type RootMoveCategories = RootCollections;
export type MoveCategoryMap = Record<string, Datasworn.MoveCategory>;
export type MoveMap = Record<string, Datasworn.Move | Datasworn.EmbeddedMove>;
export type RootOracleCollections = RootCollections;
export type OracleCollectionMap = Record<string, Datasworn.OracleCollection>;
export type OracleRollableMap = Record<
  string,
  Datasworn.OracleRollable | Datasworn.EmbeddedOracleRollable
>;
export type DataswornIdAliases = Record<string, string>;

interface DataswornTreeStoreState {
  rulesError: string | null;
  activeRules: Record<string, Datasworn.RulesPackage>;
  autoRollCursedDie: boolean;

  assets: {
    assetCollectionMap: AssetCollectionMap;
    assetMap: AssetMap;
    rootAssetCollections: RootCollections;
    assetCollectionAliases: DataswornIdAliases;
    assetAliases: DataswornIdAliases;
  };
  moves: {
    rootMoveCategories: RootMoveCategories;
    moveCategoryMap: MoveCategoryMap;
    moveMap: MoveMap;
    moveCategoryAliases: DataswornIdAliases;
    moveAliases: DataswornIdAliases;
  };
  oracles: {
    rootOracleCollections: RootOracleCollections;
    oracleCollectionMap: OracleCollectionMap;
    oracleRollableMap: OracleRollableMap;
    oracleCollectionAliases: DataswornIdAliases;
    oracleAliases: DataswornIdAliases;
  };

  statRules: Record<string, Datasworn.StatRule>;
  conditionMeterRules: Record<string, Datasworn.ConditionMeterRule>;
  impactRules: {
    impactCategories: Record<string, Datasworn.ImpactCategory>;
    impacts: Record<string, Datasworn.ImpactRule>;
  };
  specialTrackRules: Record<string, Datasworn.SpecialTrackRule>;
  trackRules: Record<string, Datasworn.TrackRule>;
  challengeRankRules: Record<string, Datasworn.ChallengeRankRule>;
  positionRule: Datasworn.PositionRule | null;
  momentumRule: Datasworn.MomentumRule | null;
}

interface DataswornTreeStoreActions {
  setActiveRules: (
    tree: Record<string, Datasworn.RulesPackage>,
    playset: PlaysetConfig,
  ) => void;
  setRulesError: (error: string | null) => void;
}

export const useDataswornTreeStore = createWithEqualityFn<
  DataswornTreeStoreState & DataswornTreeStoreActions
>()(
  immer((set) => ({
    rulesError: null,
    activeRules: {},
    autoRollCursedDie: true,

    assets: {
      assetCollectionMap: {},
      assetMap: {},
      rootAssetCollections: {},
      assetCollectionAliases: {},
      assetAliases: {},
    },
    moves: {
      moveCategoryMap: {},
      moveMap: {},
      rootMoveCategories: {},
      moveCategoryAliases: {},
      moveAliases: {},
    },
    oracles: {
      oracleCollectionMap: {},
      oracleRollableMap: {},
      rootOracleCollections: {},
      oracleCollectionAliases: {},
      oracleAliases: {},
    },

    statRules: {},
    conditionMeterRules: {},
    impactRules: {
      impactCategories: {},
      impacts: {},
    },
    specialTrackRules: {},
    trackRules: {},
    challengeRankRules: {},
    positionRule: null,
    momentumRule: null,

    setActiveRules: (tree, playset) => {
      set((store) => {
        store.activeRules = {
          [ironLinkAskTheOracleRulesPackage._id]:
            ironLinkAskTheOracleRulesPackage,
          ...sortRulesPackages(tree),
        };
        store.autoRollCursedDie = !playset.disableAutomaticCursedDieRolls;

        const assetMaps = parseCollectionsIntoMaps<Datasworn.AssetCollection>(
          store.activeRules,
          {
            collectionExclusions: playset.excludes?.assetCategories ?? {},
            itemExclusions: playset.excludes?.assets ?? {},
          },
          "asset_collection:*/*",
        );
        store.assets = {
          assetCollectionMap: assetMaps.collectionMap,
          assetMap: assetMaps.itemMap,
          rootAssetCollections: assetMaps.rootCollections,
          assetCollectionAliases: assetMaps.collectionAliases,
          assetAliases: assetMaps.itemAliases,
        };

        const moveMaps = parseCollectionsIntoMaps<Datasworn.MoveCategory>(
          store.activeRules,
          {
            collectionExclusions: playset.excludes?.moveCategories ?? {},
            itemExclusions: playset.excludes?.moves ?? {},
          },
          "move_category:*/*",
        );
        store.moves = {
          moveCategoryMap: moveMaps.collectionMap,
          moveMap: moveMaps.itemMap,
          rootMoveCategories: moveMaps.rootCollections,
          moveCategoryAliases: moveMaps.collectionAliases,
          moveAliases: moveMaps.itemAliases,
        };

        const oracleMaps = parseCollectionsIntoMaps<Datasworn.OracleCollection>(
          store.activeRules,
          {
            collectionExclusions: playset.excludes?.oracleCategories ?? {},
            itemExclusions: playset.excludes?.oracles ?? {},
          },
          "oracle_collection:*/*",
        );
        store.oracles = {
          oracleCollectionMap: oracleMaps.collectionMap,
          oracleRollableMap: oracleMaps.itemMap,
          rootOracleCollections: oracleMaps.rootCollections,
          oracleCollectionAliases: oracleMaps.collectionAliases,
          oracleAliases: oracleMaps.itemAliases,
        };

        Object.values(store.moves.moveMap).forEach((move) => {
          if ("oracles" in move) {
            Object.values(move.oracles ?? {}).forEach((oracle) => {
              store.oracles.oracleRollableMap[oracle._id] = oracle;
            });
          }
        });
        Object.values(store.assets.assetMap).forEach((asset) => {
          asset.abilities.forEach((ability) => {
            if (ability.oracles) {
              Object.values(ability.oracles).forEach((oracle) => {
                store.oracles.oracleRollableMap[oracle._id] = oracle;
              });
            }
            if (ability.moves) {
              Object.values(ability.moves).forEach((move) => {
                store.moves.moveMap[move._id] = move;
              });
            }
          });
        });

        store.statRules = parseStatRules(store.activeRules);
        store.conditionMeterRules = parseConditionMeterRules(store.activeRules);
        store.impactRules = parseImpactRules(store.activeRules);
        store.specialTrackRules = parseSpecialTrackRules(store.activeRules);
        store.trackRules = parseTrackRules(store.activeRules);
        store.challengeRankRules = parseChallengeRankRules(store.activeRules);
        store.positionRule = parsePositionRule(store.activeRules);
        store.momentumRule = parseMomentumRule(store.activeRules);
      });
    },
    setRulesError: (error: string | null) => {
      set((state) => {
        state.rulesError = error;
      });
    },
  })),
  deepEqual,
);

export function useDataswornTree() {
  return useDataswornTreeStore((state) => state.activeRules);
}

export function useSetDataswornTree() {
  const setActiveRules = useDataswornTreeStore((state) => state.setActiveRules);
  return setActiveRules;
}

export function useAssets() {
  return useDataswornTreeStore((state) => state.assets);
}

export function useConditionMeterRules() {
  return useDataswornTreeStore((state) => state.conditionMeterRules);
}

export function useImpactRules() {
  return useDataswornTreeStore((state) => state.impactRules);
}

export function useMoves() {
  const assetMoveCategories = useActiveAssetMoveCategories();
  const { rootMoveCategories, moveCategoryMap, moveMap } =
    useDataswornTreeStore((store) => store.moves);

  return useMemo(() => {
    if (Object.keys(assetMoveCategories).length > 0) {
      const rootMoveCategoriesWithAssetCategories = {
        ...rootMoveCategories,
      };
      let moveCategoryMapWithAssetCategories = {
        ...moveCategoryMap,
      };
      let moveMapWithAssetMoves = {
        ...moveMap,
      };

      Object.entries(assetMoveCategories).forEach(
        ([rulesetId, assetMoveCategory]) => {
          rootMoveCategoriesWithAssetCategories[rulesetId] = {
            ...rootMoveCategoriesWithAssetCategories[rulesetId],
            rootCollectionIds: [
              ...rootMoveCategoriesWithAssetCategories[rulesetId]
                .rootCollectionIds,
              assetMoveCategory._id,
            ],
          };
          moveCategoryMapWithAssetCategories = {
            ...moveCategoryMapWithAssetCategories,
            [assetMoveCategory._id]: assetMoveCategory,
          };
          moveMapWithAssetMoves = {
            ...moveMapWithAssetMoves,
            ...assetMoveCategory.contents,
          };
        },
      );

      return {
        rootMoveCategories: rootMoveCategoriesWithAssetCategories,
        moveCategoryMap: moveCategoryMapWithAssetCategories,
        moveMap: moveMapWithAssetMoves,
      };
    }
    return { rootMoveCategories, moveCategoryMap, moveMap };
  }, [assetMoveCategories, rootMoveCategories, moveCategoryMap, moveMap]);
}

export function useOracles() {
  const assetOracleCollections = useActiveAssetOracleCollections();
  const { rootOracleCollections, oracleCollectionMap, oracleRollableMap } =
    useDataswornTreeStore((store) => store.oracles);

  if (Object.keys(assetOracleCollections).length > 0) {
    const rootOracleCollectionsWithAssetCollections = {
      ...rootOracleCollections,
    };
    let oracleCollectionMapWithAssetCollections = {
      ...oracleCollectionMap,
    };
    let oracleRollableMapWithAssetOracles = {
      ...oracleRollableMap,
    };

    Object.entries(assetOracleCollections).forEach(
      ([rulesetId, assetOracleCollection]) => {
        rootOracleCollectionsWithAssetCollections[rulesetId] = {
          ...rootOracleCollectionsWithAssetCollections[rulesetId],
          rootCollectionIds: [
            ...rootOracleCollectionsWithAssetCollections[rulesetId]
              .rootCollectionIds,
            assetOracleCollection._id,
          ],
        };
        oracleCollectionMapWithAssetCollections = {
          ...oracleCollectionMapWithAssetCollections,
          [assetOracleCollection._id]: assetOracleCollection,
        };

        oracleRollableMapWithAssetOracles = {
          ...oracleRollableMapWithAssetOracles,
          ...assetOracleCollection.contents,
        };
      },
    );

    return {
      rootOracleCollections: rootOracleCollectionsWithAssetCollections,
      oracleCollectionMap: oracleCollectionMapWithAssetCollections,
      oracleRollableMap: oracleRollableMapWithAssetOracles,
    };
  }

  return { rootOracleCollections, oracleCollectionMap, oracleRollableMap };
}

export function useSpecialTrackRules() {
  return useDataswornTreeStore((state) => state.specialTrackRules);
}

export function useStatRules() {
  return useDataswornTreeStore((state) => state.statRules);
}

export function useTrackRules() {
  return useDataswornTreeStore((state) => state.trackRules);
}

export function useChallengeRankRules() {
  return useDataswornTreeStore((state) => state.challengeRankRules);
}

/** Null when the active rules have no position, as Elegy's don't. */
export function usePositionRule() {
  return useDataswornTreeStore((state) => state.positionRule);
}

/** Null when the active rules have no momentum. */
export function useMomentumRule() {
  return useDataswornTreeStore((state) => state.momentumRule);
}
