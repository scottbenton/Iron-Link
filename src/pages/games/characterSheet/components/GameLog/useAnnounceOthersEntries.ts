import { useEffect, useRef } from "react";

import type { GameLogEntry } from "ui/game/GameLog";

import { useSetAnnouncement } from "stores/appState.store";

/** How long a burst of entries is gathered before the latest is read. */
export const OTHERS_ENTRY_ANNOUNCE_DELAY_MS = 1500;

/**
 * Reads entries other people add to the log while it is shown: just the
 * latest of a burst, after a short wait, so a flurry of rolls isn't read
 * one over another. The person's own entries are left out, since their
 * rolls announce themselves, and so are the entries already there when the
 * log loads and earlier ones loaded later. The list itself isn't live for
 * the same reasons.
 */
export function useAnnounceOthersEntries(
  entries: GameLogEntry[],
  options: {
    /** The log is on screen. */
    open: boolean;
    /** The first entries have loaded; until then nothing is new. */
    loaded: boolean;
    /** What is read for an entry. */
    describe: (entry: GameLogEntry) => string;
    /**
     * The filter the entries are for. A switch brings in a list of its own,
     * so it starts over as if the log had just loaded.
     */
    filter?: string;
  },
) {
  const { open, loaded, describe, filter } = options;
  const announce = useSetAnnouncement();

  const seen = useRef<Set<string> | null>(null);
  const oldestSeen = useRef(Infinity);
  const pending = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const describeRef = useRef(describe);
  useEffect(() => {
    describeRef.current = describe;
  });

  const shownFilter = useRef(filter);

  useEffect(() => {
    // A switch starts over: the next loaded list is the starting point, and
    // an entry from the old list still waiting is not read.
    if (shownFilter.current !== filter) {
      shownFilter.current = filter;
      seen.current = null;
      oldestSeen.current = Infinity;
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      pending.current = null;
    }

    const remember = (entry: GameLogEntry) => {
      seen.current?.add(entry.id);
      oldestSeen.current = Math.min(
        oldestSeen.current,
        entry.timestamp.getTime(),
      );
    };

    const known = seen.current;
    if (!loaded || !known) {
      if (loaded) seen.current = new Set();
      entries.forEach(remember);
      return;
    }

    // New to this log, and not an earlier entry loaded on request.
    const floor =
      oldestSeen.current === Infinity ? -Infinity : oldestSeen.current;
    const fresh = entries.filter(
      (entry) => !known.has(entry.id) && entry.timestamp.getTime() >= floor,
    );
    entries.forEach(remember);

    const latest = fresh.filter((entry) => !entry.author.isYou).pop();
    if (!open || !latest) return;
    pending.current = describeRef.current(latest);
    if (timer.current) return;
    timer.current = setTimeout(() => {
      timer.current = null;
      if (pending.current) announce(pending.current);
      pending.current = null;
    }, OTHERS_ENTRY_ANNOUNCE_DELAY_MS);
  }, [entries, open, loaded, announce, filter]);

  // Closing the log, or leaving it, drops anything still waiting.
  useEffect(() => {
    if (open) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    pending.current = null;
  }, [open]);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
}
