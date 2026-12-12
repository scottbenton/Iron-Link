// Rolls, announcements, datasworn dialog, themes
import deepEqual from "fast-deep-equal";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { createWithEqualityFn } from "zustand/traditional";

export enum ModifierKeys {
  Alt = "Alt",
  Control = "Control",
  Meta = "Meta",
}

interface AccessibilityState {
  modifierKey: ModifierKeys | undefined;
  keybinds: Record<string, string>;
  /** Toasts that would close themselves stay until dismissed. */
  keepNotificationsUntilDismissed: boolean;
}

interface AccessibilityActions {
  setModifierKey: (modifierKey: ModifierKeys | undefined) => void;
  setKeybind: (action: string, key: string) => void;
  setKeepNotificationsUntilDismissed: (keep: boolean) => void;
}

export const useAccessibilityState = createWithEqualityFn<
  AccessibilityState & AccessibilityActions
>()(
  persist(
    immer((set) => ({
      modifierKey: undefined,
      keybinds: {},
      keepNotificationsUntilDismissed: false,

      setModifierKey: (modifierKey) => {
        set((state) => {
          state.modifierKey = modifierKey;
        });
      },
      setKeybind: (action, key) => {
        set((state) => {
          state.keybinds[action] = key;
        });
      },
      setKeepNotificationsUntilDismissed: (keep) => {
        set((state) => {
          state.keepNotificationsUntilDismissed = keep;
        });
      },
    })),
    {
      name: "iron-link-accessibility-settings",
    },
  ),
  deepEqual,
);
