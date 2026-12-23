import { useCallback, useEffect, useRef } from "react";

import { useWorldEntriesStore } from "stores/worldEntries.store";

import type { IWorldEntry } from "services/worldEntries.service";
import type { WorldFieldValue } from "services/worldEntryFieldValues.service";

type Value = WorldFieldValue | null;

// How long a field waits after its last change before saving it.
export const WORLD_FIELD_SAVE_DELAY_MS = 1000;

/**
 * Changes a field's value at once and saves it after a pause, like the
 * debounced fields elsewhere in the app, so rolling again and again sends one
 * save. The change shows through the world entries store as a draft, so the
 * field and everything else reading the entry's values show it until the
 * stored value matches; a failed save shows the stored value again. Leaving
 * saves at once.
 */
export function useWorldFieldDraft(
  entry: Pick<IWorldEntry, "id" | "worldId">,
  fieldDefinitionId: string,
  save: (value: Value) => Promise<void>,
): (value: Value) => void {
  const { id: entryId, worldId } = entry;
  const draftFieldValue = useWorldEntriesStore(
    (store) => store.draftFieldValue,
  );
  const pending = useRef<{
    value: Value;
    timeout: ReturnType<typeof setTimeout>;
  }>(undefined);
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  });

  const flush = useCallback(() => {
    const sending = pending.current;
    if (!sending) return;
    clearTimeout(sending.timeout);
    pending.current = undefined;
    saveRef.current(sending.value).catch(() => {});
  }, []);
  useEffect(() => flush, [flush]);

  return useCallback(
    (value: Value) => {
      draftFieldValue(entryId, worldId, fieldDefinitionId, value);
      if (pending.current) clearTimeout(pending.current.timeout);
      pending.current = {
        value,
        timeout: setTimeout(flush, WORLD_FIELD_SAVE_DELAY_MS),
      };
    },
    [draftFieldValue, entryId, worldId, fieldDefinitionId, flush],
  );
}
