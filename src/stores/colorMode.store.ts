import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { UIColorMode } from "ui/theme";

export const colorModeLocalStorageKey = "iron-link-color-mode";

/** Light, dark, or whatever the device's system setting is. */
export type ColorModeChoice = UIColorMode | "system";

const darkQuery = "(prefers-color-scheme: dark)";

function systemPrefersDark() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(darkQuery).matches
  );
}

function asMode(value: string | null): UIColorMode | undefined {
  return value === "light" || value === "dark" ? value : undefined;
}

/**
 * The mode an earlier build chose on this device. That build kept a mode
 * per system setting: what to wear while the system is light
 * (`mui-color-scheme-light`) and while it is dark (`mui-color-scheme-dark`),
 * unless `mui-mode` fixed one. The same pick for both is a fixed choice; the
 * usual light-for-light, dark-for-dark is the system setting.
 */
export function readLegacyColorModeChoice(): ColorModeChoice {
  try {
    const fixed = asMode(localStorage.getItem("mui-mode"));
    if (fixed) return fixed;
    const forLight =
      asMode(localStorage.getItem("mui-color-scheme-light")) ?? "light";
    const forDark =
      asMode(localStorage.getItem("mui-color-scheme-dark")) ?? "dark";
    if (forLight === forDark) return forLight;
    if (forLight === "light" && forDark === "dark") return "system";
    return systemPrefersDark() ? forDark : forLight;
  } catch {
    return "system";
  }
}

interface ColorModeState {
  /** This device's colour mode. Never saved on the account. */
  choice: ColorModeChoice;
  setChoice: (choice: ColorModeChoice) => void;
}

export const useColorModeStore = create<ColorModeState>()(
  persist(
    (set) => ({
      choice: "system",
      setChoice: (choice) => set({ choice }),
    }),
    {
      name: colorModeLocalStorageKey,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ choice: state.choice }),
      merge: (persisted, current) => {
        const choice = (persisted as Partial<ColorModeState> | undefined)
          ?.choice;
        return {
          ...current,
          choice:
            choice === "light" || choice === "dark" || choice === "system"
              ? choice
              : readLegacyColorModeChoice(),
        };
      },
    },
  ),
);

// A choice made in another tab applies here too.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === colorModeLocalStorageKey) {
      void useColorModeStore.persist.rehydrate();
    }
  });
}

function subscribeToSystemMode(onChange: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function")
    return () => {};
  const query = window.matchMedia(darkQuery);
  query.addEventListener?.("change", onChange);
  return () => query.removeEventListener?.("change", onChange);
}

/** The device's system setting, following it as it changes. */
export function useSystemColorMode(): UIColorMode {
  const dark = useSyncExternalStore(
    subscribeToSystemMode,
    systemPrefersDark,
    () => false,
  );
  return dark ? "dark" : "light";
}

/** The mode in effect: this device's choice, or its system setting. */
export function useResolvedColorMode(): UIColorMode {
  const choice = useColorModeStore((state) => state.choice);
  const system = useSystemColorMode();
  return choice === "system" ? system : choice;
}
