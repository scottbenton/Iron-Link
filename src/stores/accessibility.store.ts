// Rolls, announcements, datasworn dialog, themes
import deepEqual from "fast-deep-equal";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { createWithEqualityFn } from "zustand/traditional";

import type { UIMotionPreference } from "ui/theme/uiMotion";

import { keyToShortcutCode } from "lib/shortcutKeys.lib";

export enum ModifierKeys {
  Alt = "Alt",
  Control = "Control",
  Meta = "Meta",
}

export type MotionPreference = UIMotionPreference;

interface AccessibilityState {
  modifierKey: ModifierKeys | undefined;
  /** Each focus shortcut's key, as a `KeyboardEvent.code` ("KeyN"). */
  keybinds: Record<string, string>;
  motion: MotionPreference;
}

interface AccessibilityActions {
  setModifierKey: (modifierKey: ModifierKeys | undefined) => void;
  setKeybind: (action: string, code: string) => void;
  setMotion: (motion: MotionPreference) => void;
}

/**
 * Version 0 stored each shortcut as the `key` of its press; version 1
 * stores its `code`.
 */
export function migrateAccessibilityState(
  persisted: unknown,
  version: number,
): unknown {
  if (version >= 1 || !persisted || typeof persisted !== "object") {
    return persisted;
  }
  const state = persisted as Partial<AccessibilityState>;
  const keybinds: Record<string, string> = {};
  for (const [action, key] of Object.entries(state.keybinds ?? {})) {
    const code = typeof key === "string" ? keyToShortcutCode(key) : undefined;
    if (code) keybinds[action] = code;
  }
  return { ...state, keybinds };
}

export const useAccessibilityState = createWithEqualityFn<
  AccessibilityState & AccessibilityActions
>()(
  persist(
    immer((set) => ({
      modifierKey: undefined,
      keybinds: {},
      motion: "system",

      setModifierKey: (modifierKey) => {
        set((state) => {
          state.modifierKey = modifierKey;
        });
      },
      setKeybind: (action, code) => {
        set((state) => {
          state.keybinds[action] = code;
        });
      },
      setMotion: (motion) => {
        set((state) => {
          state.motion = motion;
        });
      },
    })),
    {
      name: "iron-link-accessibility-settings",
      version: 1,
      migrate: (persisted, version) =>
        migrateAccessibilityState(persisted, version) as AccessibilityState &
          AccessibilityActions,
    },
  ),
  deepEqual,
);
