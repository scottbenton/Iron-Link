import { useEffect } from "react";

import { useAnnounce } from "../../components/Announcer";

// Long enough that a screen reader isn't talked over after every keystroke.
const ANNOUNCE_DELAY_MS = 1000;

/**
 * Reads how many assets a search shows once typing settles. Nothing is read
 * while the search is empty.
 */
export function useAnnouncePickerResults(search: string, message: string) {
  const announce = useAnnounce();
  const active = search.length > 0;

  useEffect(() => {
    if (!active) return;
    const timeout = setTimeout(() => announce(message), ANNOUNCE_DELAY_MS);
    return () => clearTimeout(timeout);
  }, [announce, active, message, search]);
}
