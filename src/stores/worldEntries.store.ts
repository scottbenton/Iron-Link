import deepEqual from "fast-deep-equal";
import { current, isDraft } from "immer";
import { useEffect } from "react";
import { immer } from "zustand/middleware/immer";
import { createWithEqualityFn } from "zustand/traditional";

import { isValidWorldEntryParent } from "lib/worldEntryParents";

import {
  ErrorNoun,
  ErrorReason,
  ErrorVerb,
  createRepositoryError,
} from "repositories/errors/RepositoryErrors";
import {
  EditPermissions,
  ReadPermissions,
  WorldPermission,
  isGuideEquivalent,
} from "repositories/shared.types";

import type { RichTextContentStore } from "services/richTextContent.service";
import {
  IWorldEntry,
  IWorldEntryNotesContent,
  IWorldEntryUpdate,
  WorldEntriesService,
} from "services/worldEntries.service";
import {
  IWorldEntryFieldValue,
  WorldEntryFieldValuesService,
  WorldFieldValue,
} from "services/worldEntryFieldValues.service";

import { useAuthStore, useUID } from "./auth.store";
import { useWorldStore } from "./world.store";

const ENTRY_ARRIVAL_TIMEOUT_MS = 10000;
// How long an edit keeps showing after its save if the stored value never
// matches it, as when someone else's edit lands after it.
const DRAFT_CATCH_UP_TIMEOUT_MS = 10000;

// A rename not stored yet, over the name the database holds.
interface NameDraft {
  name: string;
  savedName: string;
}

// A field value not stored yet (null to delete it), over the stored value.
interface ValueDraft {
  value: WorldFieldValue | null;
  saved: IWorldEntryFieldValue | undefined;
  worldId: string;
}

interface EntryPermissions {
  canEdit: boolean;
  canDelete: boolean;
  canChangePermissions: boolean;
}

interface WorldEntriesStoreState {
  entryState: {
    entries: Record<string, IWorldEntry>;
    permissions: Record<string, EntryPermissions>;
    loading: boolean;
    error?: string;
    // Entries this window created whose insert the listener has not
    // delivered yet. Their pages show loading rather than "unavailable".
    arriving: Record<string, true>;
  };
  // The entry whose name field takes focus when its page opens: one just
  // created from its category, so its placeholder name can be replaced.
  focusNameEntryId: string | null;
  // Every value in the world, keyed by entry id then field definition id.
  // Rich text content is not held here; it is fetched on demand.
  fieldValueState: {
    // The world being listened to; results for any other world are dropped.
    worldId: string | null;
    valuesByEntry: Record<string, Record<string, IWorldEntryFieldValue>>;
    loading: boolean;
    error?: string;
  };
  // Edits that show before their save lands. Entries and values are read
  // with these applied, so a rename or a changed field shows everywhere at
  // once: breadcrumbs, tabs, lists and the fields whose rules depend on it.
  // A draft goes when the stored value matches it, when its save fails, or
  // DRAFT_CATCH_UP_TIMEOUT_MS after its save if the stored value never does.
  drafts: {
    names: Record<string, NameDraft>;
    // Keyed by entry id then field definition id.
    values: Record<string, Record<string, ValueDraft>>;
  };
}

interface WorldEntriesStoreActions {
  listenToWorldEntries: (
    uid: string | undefined,
    worldId: string,
    permission: WorldPermission,
  ) => () => void;
  listenToWorldFieldValues: (worldId: string) => () => void;

  createEntry: (
    uid: string,
    worldId: string,
    categoryId: string,
    name: string,
    readPermissions: ReadPermissions,
    editPermissions: EditPermissions,
    parentEntryId?: string,
  ) => Promise<string>;
  updateEntry: (entryId: string, entry: IWorldEntryUpdate) => Promise<void>;
  // Shows a name being typed before it saves; a blank one is never shown.
  draftEntryName: (entryId: string, name: string) => void;
  // Rejects without a request when the loaded entries already show the move
  // is invalid; the database checks every move regardless.
  setEntryParent: (
    entryId: string,
    parentEntryId: string | null,
  ) => Promise<void>;
  deleteEntry: (entryId: string) => Promise<void>;

  getEntryNotesContent: (entryId: string) => Promise<IWorldEntryNotesContent>;
  getEntryNotesContentStore: (entryId: string) => RichTextContentStore;

  setFieldValue: (
    entryId: string,
    worldId: string,
    fieldDefinitionId: string,
    value: WorldFieldValue | null,
  ) => Promise<void>;
  deleteFieldValue: (
    entryId: string,
    fieldDefinitionId: string,
  ) => Promise<void>;
  // Shows a field value before it saves; an empty one shows as deleted.
  draftFieldValue: (
    entryId: string,
    worldId: string,
    fieldDefinitionId: string,
    value: WorldFieldValue | null,
  ) => void;

  uploadEntryImage: (
    worldId: string,
    entryId: string,
    image: File,
  ) => Promise<{ filename: string; url: string }>;
  deleteEntryImage: (
    worldId: string,
    entryId: string,
    filename: string,
  ) => Promise<void>;

  requestNameFocus: (entryId: string | null) => void;
  reset: () => void;
}

const defaultWorldEntriesState: WorldEntriesStoreState = {
  entryState: {
    entries: {},
    permissions: {},
    loading: true,
    arriving: {},
  },
  focusNameEntryId: null,
  fieldValueState: {
    worldId: null,
    valuesByEntry: {},
    loading: true,
  },
  drafts: {
    names: {},
    values: {},
  },
};

export const useWorldEntriesStore = createWithEqualityFn<
  WorldEntriesStoreState & WorldEntriesStoreActions
>()(
  immer((set, get) => ({
    ...defaultWorldEntriesState,

    listenToWorldEntries: (uid, worldId, permission) => {
      return WorldEntriesService.listenToWorldEntries(
        uid,
        worldId,
        permission,
        (changedEntries, removedEntryIds, replaceState) => {
          // An entry that appears outside a snapshot may be one that just
          // became readable, whose existing values send no realtime events.
          const revealedEntryIds = replaceState
            ? []
            : Object.keys(changedEntries).filter(
                (entryId) => !get().entryState.entries[entryId],
              );

          set((store) => {
            if (replaceState) {
              store.entryState.entries = {};
              store.entryState.permissions = {};
              Object.keys(store.drafts.names).forEach((entryId) => {
                if (!changedEntries[entryId])
                  delete store.drafts.names[entryId];
              });
            } else {
              removedEntryIds.forEach((entryId) => {
                delete store.entryState.entries[entryId];
                delete store.entryState.permissions[entryId];
                delete store.drafts.names[entryId];
                // Losing read access to an entry sends no value events, so
                // its values are dropped here rather than awaited.
                delete store.fieldValueState.valuesByEntry[entryId];
                delete store.drafts.values[entryId];
              });
            }
            Object.values(changedEntries).forEach((entry) => {
              store.entryState.entries[entry.id] = receiveEntry(store, entry);
            });
            Object.entries(changedEntries).forEach(([entryId, entry]) => {
              delete store.entryState.arriving?.[entryId];
              store.entryState.permissions[entryId] = getEntryPermissions(
                entry.editPermissions,
                entry.authorId,
                uid,
                permission,
              );
            });
            store.entryState.loading = false;
            store.entryState.error = undefined;
          });

          revealedEntryIds.forEach((entryId) => {
            const isCurrent = () =>
              get().fieldValueState.worldId === worldId &&
              !!get().entryState.entries[entryId];
            WorldEntryFieldValuesService.getWorldEntryFieldValues(entryId)
              .then((values) => {
                if (!isCurrent()) return;
                set((store) => {
                  const entryValues = (store.fieldValueState.valuesByEntry[
                    entryId
                  ] ??= {});
                  // Realtime events received during the read are newer, so
                  // the read only fills fields they have not set.
                  values.forEach((value) => {
                    if (store.drafts.values[entryId]?.[value.fieldDefinitionId])
                      return;
                    entryValues[value.fieldDefinitionId] ??= value;
                  });
                  if (Object.keys(entryValues).length === 0) {
                    delete store.fieldValueState.valuesByEntry[entryId];
                  }
                });
              })
              .catch((error) => {
                if (!isCurrent()) return;
                set((store) => {
                  store.fieldValueState.error = error.message;
                });
              });
          });
        },
        (error) => {
          set((store) => {
            store.entryState.loading = false;
            store.entryState.error = error.message;
          });
        },
      );
    },

    listenToWorldFieldValues: (worldId) => {
      set((store) => {
        if (store.fieldValueState.worldId !== worldId) {
          store.fieldValueState = {
            worldId,
            valuesByEntry: {},
            loading: true,
          };
          store.drafts.values = {};
        }
      });

      return WorldEntryFieldValuesService.listenToWorldFieldValues(
        worldId,
        (changedValues, removedValues, replaceState) => {
          set((store) => {
            // A late read from a previous world must not land in this one.
            if (store.fieldValueState.worldId !== worldId) return;
            if (replaceState) {
              store.fieldValueState.valuesByEntry = {};
              // A draft whose value the snapshot no longer holds sits over
              // nothing now.
              const held = new Set(
                changedValues.map(
                  (value) => `${value.entryId}/${value.fieldDefinitionId}`,
                ),
              );
              Object.entries(store.drafts.values).forEach(
                ([entryId, fieldDrafts]) => {
                  Object.keys(fieldDrafts).forEach((fieldDefinitionId) => {
                    if (held.has(`${entryId}/${fieldDefinitionId}`)) return;
                    receiveFieldValue(
                      store,
                      entryId,
                      fieldDefinitionId,
                      undefined,
                    );
                  });
                },
              );
            }
            changedValues.forEach((value) => {
              receiveFieldValue(
                store,
                value.entryId,
                value.fieldDefinitionId,
                value,
              );
            });
            removedValues.forEach(({ entryId, fieldDefinitionId }) => {
              receiveFieldValue(store, entryId, fieldDefinitionId, undefined);
            });
            store.fieldValueState.loading = false;
            store.fieldValueState.error = undefined;
          });
        },
        (error) => {
          set((store) => {
            if (store.fieldValueState.worldId !== worldId) return;
            store.fieldValueState.loading = false;
            store.fieldValueState.error = error.message;
          });
        },
      );
    },

    createEntry: (
      uid,
      worldId,
      categoryId,
      name,
      readPermissions,
      editPermissions,
      parentEntryId,
    ) => {
      return WorldEntriesService.addWorldEntry(
        uid,
        worldId,
        categoryId,
        name,
        readPermissions,
        editPermissions,
        parentEntryId,
      ).then((entryId) => {
        if (!get().entryState.entries[entryId]) {
          set((store) => {
            store.entryState.arriving[entryId] = true;
          });
          // Stop waiting if the insert never arrives, so the page can say
          // the entry is unavailable.
          setTimeout(() => {
            if (!get().entryState.arriving[entryId]) return;
            set((store) => {
              delete store.entryState.arriving[entryId];
            });
          }, ENTRY_ARRIVAL_TIMEOUT_MS);
        }
        return entryId;
      });
    },
    updateEntry: (entryId, entry) => {
      const request = WorldEntriesService.updateWorldEntry(entryId, entry);
      const { name } = entry;
      if (name !== undefined) {
        settleDraft(request, () =>
          set((store) => {
            if (store.drafts.names[entryId]?.name === name) {
              clearNameDraft(store, entryId);
            }
          }),
        );
      }
      return request;
    },
    draftEntryName: (entryId, name) => {
      set((store) => {
        const entry = store.entryState.entries[entryId];
        if (!entry) return;
        const savedName = store.drafts.names[entryId]?.savedName ?? entry.name;
        const trimmedName = name.trim();
        if (!trimmedName || trimmedName === savedName) {
          clearNameDraft(store, entryId);
          return;
        }
        store.drafts.names[entryId] = { name: trimmedName, savedName };
        entry.name = trimmedName;
      });
    },
    setEntryParent: (entryId, parentEntryId) => {
      if (
        !isValidWorldEntryParent(
          get().entryState.entries,
          entryId,
          parentEntryId,
        )
      ) {
        return Promise.reject(
          createRepositoryError(
            ErrorReason.InvalidParent,
            ErrorVerb.Update,
            ErrorNoun.WorldEntry,
            false,
          ),
        );
      }
      return WorldEntriesService.setWorldEntryParent(entryId, parentEntryId);
    },
    deleteEntry: async (entryId) => {
      const entry = get().entryState.entries[entryId];
      // Its stored images go first: the storage policies read the entry row
      // to decide who may see and remove them, so once the row is gone they
      // can no longer be removed. A failure here never blocks the delete.
      if (entry) {
        await WorldEntriesService.deleteWorldEntryFiles(
          entry.worldId,
          entryId,
        ).catch(() => undefined);
      }
      await WorldEntriesService.deleteWorldEntry(entryId);
    },

    getEntryNotesContent: (entryId) => {
      return WorldEntriesService.getWorldEntryNotesContent(entryId);
    },
    getEntryNotesContentStore: (entryId) => {
      return WorldEntriesService.getWorldEntryNotesContentStore(
        entryId,
        () => useAuthStore.getState().token,
      );
    },

    setFieldValue: (entryId, worldId, fieldDefinitionId, value) => {
      const request = WorldEntryFieldValuesService.setWorldEntryFieldValue(
        entryId,
        worldId,
        fieldDefinitionId,
        value,
      );
      settleDraft(request, () =>
        set((store) => {
          clearValueDraft(store, entryId, fieldDefinitionId, value);
        }),
      );
      return request;
    },
    deleteFieldValue: (entryId, fieldDefinitionId) => {
      const request = WorldEntryFieldValuesService.deleteWorldEntryFieldValue(
        entryId,
        fieldDefinitionId,
      );
      settleDraft(request, () =>
        set((store) => {
          clearValueDraft(store, entryId, fieldDefinitionId, null);
        }),
      );
      return request;
    },
    draftFieldValue: (entryId, worldId, fieldDefinitionId, value) => {
      set((store) => {
        const next = isEmptyWorldFieldValue(value) ? null : value;
        const existing = store.drafts.values[entryId]?.[fieldDefinitionId];
        const saved = plain(
          existing
            ? existing.saved
            : store.fieldValueState.valuesByEntry[entryId]?.[fieldDefinitionId],
        );
        // A field changed back to its stored value keeps a draft while it has
        // one, since that draft's save may still be on its way and would
        // otherwise show when it arrives.
        if (!existing && deepEqual(next, saved?.value ?? null)) return;
        const draft: ValueDraft = { value: next, saved, worldId };
        (store.drafts.values[entryId] ??= {})[fieldDefinitionId] = draft;
        showFieldValue(
          store,
          entryId,
          fieldDefinitionId,
          withDraft(draft, entryId, fieldDefinitionId),
        );
      });
    },

    uploadEntryImage: (worldId, entryId, image) => {
      return WorldEntriesService.uploadWorldEntryImage(worldId, entryId, image);
    },
    deleteEntryImage: (worldId, entryId, filename) => {
      return WorldEntriesService.deleteWorldEntryImage(
        worldId,
        entryId,
        filename,
      );
    },

    requestNameFocus: (entryId) => {
      set((store) => {
        store.focusNameEntryId = entryId;
      });
    },

    reset: () => {
      set((store) => ({ ...store, ...defaultWorldEntriesState }));
    },
  })),
  deepEqual,
);

// Values start and stop with entries so every view of the entries can read
// their fields too. Mount it with the world and configuration subscriptions
// (at game open or on the standalone world page), so moving between world
// views never reloads entries; views read the store instead.
export function useListenToWorldEntries(worldId: string | undefined) {
  const uid = useUID();
  const worldPermission = useWorldStore((store) => store.worldPermission);

  const listenToWorldEntries = useWorldEntriesStore(
    (store) => store.listenToWorldEntries,
  );
  const listenToWorldFieldValues = useWorldEntriesStore(
    (store) => store.listenToWorldFieldValues,
  );
  const resetStore = useWorldEntriesStore((store) => store.reset);

  useEffect(() => {
    if (worldId && worldPermission) {
      // Restarted on permission changes too: RLS decides which values (gm_only
      // ones especially) the snapshot returns.
      const unsubscribeEntries = listenToWorldEntries(
        uid,
        worldId,
        worldPermission,
      );
      const unsubscribeValues = listenToWorldFieldValues(worldId);
      return () => {
        unsubscribeEntries();
        unsubscribeValues();
      };
    }
  }, [
    worldId,
    uid,
    worldPermission,
    listenToWorldEntries,
    listenToWorldFieldValues,
  ]);

  // Only the owner resets the store; see useListenToWorldConfiguration.
  useEffect(() => {
    if (!worldId) return;
    return () => {
      resetStore();
    };
  }, [worldId, resetStore]);
}

// Clears a draft once its save fails, or after a while once it succeeds,
// if the stored value has not matched it by then.
function settleDraft(request: Promise<void>, clear: () => void) {
  request.then(() => {
    setTimeout(clear, DRAFT_CATCH_UP_TIMEOUT_MS);
  }, clear);
}

// A copy that outlives the store update it was read in.
function plain<T>(value: T): T {
  return isDraft(value) ? current(value) : value;
}

export function isEmptyWorldFieldValue(value: WorldFieldValue | null) {
  return Array.isArray(value) ? value.length === 0 : !value;
}

// An entry as stored, with its draft name over it until the stored name
// matches.
function receiveEntry(
  store: WorldEntriesStoreState,
  entry: IWorldEntry,
): IWorldEntry {
  const draft = store.drafts.names[entry.id];
  if (!draft) return entry;
  if (draft.name === entry.name) {
    delete store.drafts.names[entry.id];
    return entry;
  }
  draft.savedName = entry.name;
  return { ...entry, name: draft.name };
}

function clearNameDraft(store: WorldEntriesStoreState, entryId: string) {
  const draft = store.drafts.names[entryId];
  if (!draft) return;
  const entry = store.entryState.entries[entryId];
  if (entry) entry.name = draft.savedName;
  delete store.drafts.names[entryId];
}

// What a field shows: its draft over the stored value, or nothing for a
// draft that deletes it.
function withDraft(
  draft: ValueDraft,
  entryId: string,
  fieldDefinitionId: string,
): IWorldEntryFieldValue | undefined {
  if (draft.value === null) return undefined;
  return {
    ...(draft.saved ?? {
      entryId,
      fieldDefinitionId,
      worldId: draft.worldId,
      // The database sets this from the field definition on save, and
      // nothing reads it from a value.
      gmOnly: false,
    }),
    value: draft.value,
  };
}

function showFieldValue(
  store: WorldEntriesStoreState,
  entryId: string,
  fieldDefinitionId: string,
  value: IWorldEntryFieldValue | undefined,
) {
  const valuesByEntry = store.fieldValueState.valuesByEntry;
  if (value) {
    (valuesByEntry[entryId] ??= {})[fieldDefinitionId] = value;
    return;
  }
  const entryValues = valuesByEntry[entryId];
  if (!entryValues) return;
  delete entryValues[fieldDefinitionId];
  if (Object.keys(entryValues).length === 0) {
    delete valuesByEntry[entryId];
  }
}

// Takes in a stored value (undefined once deleted), keeping a draft showing
// over it until the two match.
function receiveFieldValue(
  store: WorldEntriesStoreState,
  entryId: string,
  fieldDefinitionId: string,
  saved: IWorldEntryFieldValue | undefined,
) {
  const draft = store.drafts.values[entryId]?.[fieldDefinitionId];
  if (draft && !deepEqual(draft.value, saved?.value ?? null)) {
    draft.saved = saved;
    showFieldValue(
      store,
      entryId,
      fieldDefinitionId,
      withDraft(draft, entryId, fieldDefinitionId),
    );
    return;
  }
  if (draft) deleteValueDraft(store, entryId, fieldDefinitionId);
  showFieldValue(store, entryId, fieldDefinitionId, saved);
}

// Shows the stored value again, if the draft is still the given value.
function clearValueDraft(
  store: WorldEntriesStoreState,
  entryId: string,
  fieldDefinitionId: string,
  value: WorldFieldValue | null,
) {
  const draft = store.drafts.values[entryId]?.[fieldDefinitionId];
  if (!draft || !deepEqual(draft.value, value)) return;
  const saved = plain(draft.saved);
  deleteValueDraft(store, entryId, fieldDefinitionId);
  showFieldValue(store, entryId, fieldDefinitionId, saved);
}

function deleteValueDraft(
  store: WorldEntriesStoreState,
  entryId: string,
  fieldDefinitionId: string,
) {
  const fieldDrafts = store.drafts.values[entryId];
  if (!fieldDrafts) return;
  delete fieldDrafts[fieldDefinitionId];
  if (Object.keys(fieldDrafts).length === 0) {
    delete store.drafts.values[entryId];
  }
}

// The entry's name as stored, without a rename that has not saved yet.
export function useSavedWorldEntryName(entryId: string): string | undefined {
  return useWorldEntriesStore(
    (store) =>
      store.drafts.names[entryId]?.savedName ??
      store.entryState.entries[entryId]?.name,
  );
}

const NO_FIELD_VALUES: Record<string, IWorldEntryFieldValue> = {};

// One entry's values, keyed by field definition id.
export function useWorldEntryFieldValues(
  entryId: string,
): Record<string, IWorldEntryFieldValue> {
  return useWorldEntriesStore(
    (store) => store.fieldValueState.valuesByEntry[entryId] ?? NO_FIELD_VALUES,
  );
}

// Every entry's values, keyed by entry id then field definition id.
export function useWorldFieldValuesByEntry(): Record<
  string,
  Record<string, IWorldEntryFieldValue>
> {
  return useWorldEntriesStore((store) => store.fieldValueState.valuesByEntry);
}

// Mirrors the world_entries update/delete policies: explicit viewers are
// read-only, guides/editors/owners can always delete, and edit access follows
// the entry's edit_permissions.
export function getEntryPermissions(
  editPermissions: EditPermissions,
  authorId: string,
  uid: string | undefined,
  worldPermission: WorldPermission,
): EntryPermissions {
  if (
    !uid ||
    worldPermission === WorldPermission.None ||
    worldPermission === WorldPermission.Viewer
  ) {
    return { canEdit: false, canDelete: false, canChangePermissions: false };
  }

  const isAuthor = authorId === uid;
  const isGuide = isGuideEquivalent(worldPermission);

  let canEdit: boolean;
  switch (editPermissions) {
    case EditPermissions.AllPlayers:
      canEdit = true;
      break;
    case EditPermissions.GuidesAndAuthor:
      canEdit = isAuthor || isGuide;
      break;
    case EditPermissions.OnlyGuides:
      canEdit = isGuide;
      break;
    case EditPermissions.OnlyAuthor:
      canEdit = isAuthor;
      break;
    default:
      canEdit = false;
  }

  return {
    canEdit,
    canDelete: isAuthor || isGuide,
    // Only Guides choose who sees an entry. Permissions are columns of the
    // entry, so changing them is an update the database allows only under
    // the current edit permissions.
    canChangePermissions: canEdit && isGuide,
  };
}
