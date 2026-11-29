import deepEqual from "fast-deep-equal";
import { useEffect } from "react";
import { immer } from "zustand/middleware/immer";
import { createWithEqualityFn } from "zustand/traditional";

import { WorldPermission } from "repositories/shared.types";

import type { RichTextContentStore } from "services/richTextContent.service";
import {
  IWorldPlayer,
  WorldPlayerRole,
  WorldPlayersService,
} from "services/worldPlayers.service";
import { IWorld, WorldsService } from "services/worlds.service";

import { useAuthStore, useUID } from "./auth.store";

interface WorldStoreState {
  worldId: string;
  world: IWorld | null;
  worldPlayers: Record<string, IWorldPlayer> | null;

  // Mirrors world_role(): explicit membership roles take precedence over
  // roles derived from linked games; fetched from the database so the
  // client never re-implements the derivation.
  worldPermission: WorldPermission | null;
  // Whether anyone in the world has less than Guide access. Null while
  // loading. When nobody does (solo, co-op, or a world without players),
  // permission controls would only offer distinctions nobody can notice.
  isGuided: boolean | null;

  loading: boolean;
  error?: string;
  worldDeleted: boolean;
}

interface WorldStoreActions {
  listenToWorld: (worldId: string) => () => void;
  loadWorldPermission: (worldId: string, uid: string | undefined) => void;
  loadIsGuided: (worldId: string) => void;

  createWorld: (name: string, settingKey?: string) => Promise<string>;
  updateWorldName: (worldId: string, name: string) => Promise<void>;
  getWorldNotesContent: (worldId: string) => Promise<Uint8Array>;
  getWorldNotesContentStore: (worldId: string) => RichTextContentStore;
  uploadWorldNotesImage: (worldId: string, image: File) => Promise<string>;
  deleteWorld: (worldId: string) => Promise<void>;
  countGamesLinkedToWorld: (worldId: string) => Promise<number>;
  linkGameToWorld: (
    gameId: string,
    worldId: string,
  ) => ReturnType<typeof WorldsService.linkGameToWorld>;
  unlinkGameFromWorld: (gameId: string) => Promise<void>;

  addWorldPlayer: (
    worldId: string,
    userId: string,
    role: WorldPlayerRole,
  ) => Promise<void>;
  updateWorldPlayerRole: (
    worldId: string,
    userId: string,
    role: WorldPlayerRole,
  ) => Promise<void>;
  removeWorldPlayer: (worldId: string, userId: string) => Promise<void>;
}

const defaultWorldStoreState: WorldStoreState = {
  worldId: "",
  world: null,
  worldPlayers: null,
  worldPermission: null,
  isGuided: null,
  loading: true,
  worldDeleted: false,
};

export const useWorldStore = createWithEqualityFn<
  WorldStoreState & WorldStoreActions
>()(
  immer((set) => ({
    ...defaultWorldStoreState,

    listenToWorld: (worldId: string) => {
      set((state) => {
        state.worldId = worldId;
      });

      const worldUnsubscribe = WorldsService.listenToWorld(
        worldId,
        (world) => {
          set((state) => {
            state.world = world;
            state.loading = false;
            state.error = undefined;
          });
        },
        () => {
          set((state) => {
            state.worldDeleted = true;
            state.loading = false;
          });
        },
        (error) => {
          console.error(error);
          set((state) => {
            state.loading = false;
            state.error = "Failed to load world";
          });
        },
      );

      const worldPlayersUnsubscribe = WorldPlayersService.listenToWorldPlayers(
        worldId,
        (changedPlayers, removedPlayerIds, replaceState) => {
          set((state) => {
            if (replaceState) {
              state.worldPlayers = changedPlayers;
            } else {
              state.worldPlayers = {
                ...state.worldPlayers,
                ...changedPlayers,
              };
              removedPlayerIds.forEach((userId) => {
                delete state.worldPlayers?.[userId];
              });
            }
          });
        },
        (error) => {
          console.error(error);
          set((state) => {
            state.error = "Failed to load world players";
          });
        },
      );

      return () => {
        set((state) => ({
          ...state,
          ...defaultWorldStoreState,
        }));
        worldUnsubscribe();
        worldPlayersUnsubscribe();
      };
    },

    loadWorldPermission: (worldId, uid) => {
      if (!uid) {
        set((state) => {
          state.worldPermission = WorldPermission.None;
        });
        return;
      }
      WorldsService.getWorldPermission(worldId, uid)
        .then((permission) => {
          set((state) => {
            // Ignore stale responses after switching worlds
            if (state.worldId === worldId) {
              state.worldPermission = permission;
            }
          });
        })
        .catch((error) => {
          console.error(error);
          set((state) => {
            if (state.worldId === worldId) {
              state.worldPermission = WorldPermission.None;
            }
          });
        });
    },

    loadIsGuided: (worldId) => {
      WorldsService.getWorldIsGuided(worldId)
        .then((isGuided) => {
          set((state) => {
            // Ignore stale responses after switching worlds
            if (state.worldId === worldId) {
              state.isGuided = isGuided;
            }
          });
        })
        .catch((error) => {
          console.error(error);
          set((state) => {
            if (state.worldId === worldId) {
              state.isGuided = null;
            }
          });
        });
    },

    createWorld: (name, settingKey) => {
      return WorldsService.createWorld(name, settingKey);
    },
    updateWorldName: (worldId, name) => {
      return WorldsService.updateWorldName(worldId, name);
    },
    getWorldNotesContent: (worldId) => {
      return WorldsService.getWorldNotesContent(worldId);
    },
    getWorldNotesContentStore: (worldId) => {
      return WorldsService.getWorldNotesContentStore(
        worldId,
        () => useAuthStore.getState().token,
      );
    },
    uploadWorldNotesImage: (worldId, image) => {
      return WorldsService.uploadWorldNotesImage(worldId, image);
    },
    deleteWorld: (worldId) => {
      return WorldsService.deleteWorld(worldId);
    },
    countGamesLinkedToWorld: (worldId) => {
      return WorldsService.countGamesLinkedToWorld(worldId);
    },
    linkGameToWorld: (gameId, worldId) => {
      return WorldsService.linkGameToWorld(gameId, worldId);
    },
    unlinkGameFromWorld: (gameId) => {
      return WorldsService.unlinkGameFromWorld(gameId);
    },

    addWorldPlayer: (worldId, userId, role) => {
      return WorldPlayersService.addWorldPlayer(worldId, userId, role);
    },
    updateWorldPlayerRole: (worldId, userId, role) => {
      return WorldPlayersService.updateWorldPlayerRole(worldId, userId, role);
    },
    removeWorldPlayer: (worldId, userId) => {
      return WorldPlayersService.removeWorldPlayer(worldId, userId);
    },
  })),
  deepEqual,
);

export function useListenToWorld(worldId: string | undefined) {
  const uid = useUID();

  const listenToWorld = useWorldStore((state) => state.listenToWorld);
  const loadWorldPermission = useWorldStore(
    (state) => state.loadWorldPermission,
  );
  const loadIsGuided = useWorldStore((state) => state.loadIsGuided);
  const worldPlayers = useWorldStore((state) => state.worldPlayers);

  useEffect(() => {
    if (worldId) {
      return listenToWorld(worldId);
    }
  }, [worldId, listenToWorld]);

  // The database bumps the world row when a game is linked or unlinked.
  const worldUpdatedAt = useWorldStore((state) =>
    state.world?.id === worldId ? state.world?.updatedAt.getTime() : undefined,
  );

  // Refresh the derived role whenever membership changes (covers role edits
  // for the current user; game-link changes surface on the next mount).
  useEffect(() => {
    if (worldId) {
      loadWorldPermission(worldId, uid);
    }
  }, [worldId, uid, worldPlayers, loadWorldPermission]);

  // Whether the world is guided changes with membership and with the games
  // linked to the world. Players joining a linked game surface on the next
  // mount.
  useEffect(() => {
    if (worldId) {
      loadIsGuided(worldId);
    }
  }, [worldId, uid, worldPlayers, worldUpdatedAt, loadIsGuided]);
}

// Returns null while the role is still being fetched. Collapsing that into
// `None` makes every permission-gated view flash a denied state on mount, so
// callers are expected to handle the loading case explicitly.
export function useWorldPermission(): WorldPermission | null {
  return useWorldStore((state) => state.worldPermission);
}

// Whether the world is guided: a guided game uses it, or someone in it has
// less than Guide access. Only guided worlds show sharing and visibility
// choices and set Guide-only fields apart. False while that is still loading.
export function useWorldIsGuided(): boolean {
  return useWorldStore((state) => state.isGuided === true);
}

// The loaded world's setting key, or undefined while that world is not the
// one loaded (some icons differ by setting, and fall back to shared ones).
export function useWorldSettingKey(
  worldId: string | undefined,
): string | null | undefined {
  return useWorldStore((state) =>
    worldId && state.world?.id === worldId ? state.world.settingKey : undefined,
  );
}
