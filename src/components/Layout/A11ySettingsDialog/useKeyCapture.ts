import { useEffect, useState } from "react";

import { isShortcutCode } from "lib/shortcutKeys.lib";

/**
 * Listens for the next key press for one action at a time, and captures
 * its `code` (the physical key), so a shortcut matches whatever modifier
 * is held with it. The press is taken before anything else sees it, so
 * Enter or a letter neither presses a button nor types. Escape stops
 * listening without setting a key (it closes nothing). Tab stops listening
 * and moves focus as usual; a modifier pressed alone is skipped, so the
 * key pressed with it is the one captured. Listening stops when `active`
 * turns false, such as when the dialog closes.
 */
export function useKeyCapture(
  active: boolean,
  onCapture: (actionKey: string, code: string) => void,
) {
  const [listeningFor, setListeningFor] = useState<string>();
  const listening = active ? listeningFor : undefined;

  useEffect(() => {
    if (!listening) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === "Tab") {
        setListeningFor(undefined);
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      if (event.code === "Escape") {
        setListeningFor(undefined);
        return;
      }
      if (!isShortcutCode(event.code)) return;
      setListeningFor(undefined);
      onCapture(listening, event.code);
    };
    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () =>
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
  }, [listening, onCapture]);

  useEffect(() => {
    if (!active) setListeningFor(undefined);
  }, [active]);

  return { listeningFor: listening, listenFor: setListeningFor };
}
