import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { ReferenceBlockId } from "pages/games/gamePageLayout/blocks/blockLayout";

export const gamePageLayoutLocalStorageKey = "iron-link-game-page-layout";

export type CharacterSheetSection = "overview" | "assets" | "tracks";
export type GameOverviewSection = "characters" | "assets" | "tracks";
/**
 * How the game page arranges itself from 600px: the notes as the main
 * column (the default), or the character sheet (or the game's overview),
 * with the notes as its last tab. Phones have a layout of their own either way.
 */
export type GamePageArrangement = "notesFirst" | "sheetFirst";
/**
 * A Sheet First sheet's tab: its own, or a block its layout moved there,
 * such as the Game Log.
 */
export type SheetFirstTab =
  | "assets"
  | "tracks"
  | "legacy"
  | "notes"
  | ReferenceBlockId;
export type SheetFirstOverviewTab =
  | GameOverviewSection
  | "notes"
  | ReferenceBlockId;

export const DEFAULT_GAME_SIDEBAR_WIDTH = 350;

interface GamePageLayoutState {
  /** The sheet (or game overview) column's width, per device. */
  sheetWidth: number;
  /** The reference column's width, per device. */
  referenceWidth: number;
  sheetCollapsed: boolean;
  referenceCollapsed: boolean;
  /**
   * The tab the character sheet and the game overview show on the phone
   * page. Notes First from 600px keeps its columns' open tabs in the block
   * layout store. Not remembered between visits.
   */
  characterSection: CharacterSheetSection;
  overviewSection: GameOverviewSection;
  arrangement: GamePageArrangement;
  /** The Sheet First sheet's open tab. Not remembered between visits. */
  sheetFirstTab: SheetFirstTab;
  /** The Sheet First overview's open tab. Not remembered between visits. */
  sheetFirstOverviewTab: SheetFirstOverviewTab;
  /**
   * The Game Layout dialog has been offered on this device, which happens
   * once, the first time a game opens at 600px or wider.
   */
  layoutPromptShown: boolean;
  setSheetWidth: (width: number) => void;
  setReferenceWidth: (width: number) => void;
  setSheetCollapsed: (collapsed: boolean) => void;
  setReferenceCollapsed: (collapsed: boolean) => void;
  setCharacterSection: (section: CharacterSheetSection) => void;
  setOverviewSection: (section: GameOverviewSection) => void;
  setArrangement: (arrangement: GamePageArrangement) => void;
  setSheetFirstTab: (tab: SheetFirstTab) => void;
  setSheetFirstOverviewTab: (tab: SheetFirstOverviewTab) => void;
  setLayoutPromptShown: () => void;
}

type PersistedGamePageLayout = Pick<
  GamePageLayoutState,
  | "sheetWidth"
  | "referenceWidth"
  | "sheetCollapsed"
  | "referenceCollapsed"
  | "arrangement"
  | "layoutPromptShown"
>;

/**
 * Brings a stored layout up to the current version. Version 0 predates the
 * first-open Game Layout prompt: a device already on Sheet First found the
 * setting on its own, so it isn't offered the dialog again.
 */
export function migrateGamePageLayout(
  persisted: unknown,
  version: number,
): PersistedGamePageLayout {
  const state = persisted as Partial<PersistedGamePageLayout>;
  if (version < 1) {
    return {
      ...state,
      layoutPromptShown: state.arrangement === "sheetFirst",
    } as PersistedGamePageLayout;
  }
  return state as PersistedGamePageLayout;
}

// How this device lays out the game page's columns.
export const useGamePageLayoutStore = create<GamePageLayoutState>()(
  persist(
    (set) => ({
      sheetWidth: DEFAULT_GAME_SIDEBAR_WIDTH,
      referenceWidth: DEFAULT_GAME_SIDEBAR_WIDTH,
      sheetCollapsed: false,
      referenceCollapsed: false,
      characterSection: "overview",
      overviewSection: "characters",
      arrangement: "notesFirst",
      sheetFirstTab: "assets",
      sheetFirstOverviewTab: "characters",
      layoutPromptShown: false,
      setSheetWidth: (sheetWidth) => set({ sheetWidth }),
      setReferenceWidth: (referenceWidth) => set({ referenceWidth }),
      setSheetCollapsed: (sheetCollapsed) => set({ sheetCollapsed }),
      setReferenceCollapsed: (referenceCollapsed) =>
        set({ referenceCollapsed }),
      setCharacterSection: (characterSection) => set({ characterSection }),
      setOverviewSection: (overviewSection) => set({ overviewSection }),
      setArrangement: (arrangement) => set({ arrangement }),
      setSheetFirstTab: (sheetFirstTab) => set({ sheetFirstTab }),
      setSheetFirstOverviewTab: (sheetFirstOverviewTab) =>
        set({ sheetFirstOverviewTab }),
      setLayoutPromptShown: () => set({ layoutPromptShown: true }),
    }),
    {
      name: gamePageLayoutLocalStorageKey,
      storage: createJSONStorage(() => localStorage),
      version: 1,
      migrate: migrateGamePageLayout,
      partialize: (state): PersistedGamePageLayout => ({
        sheetWidth: state.sheetWidth,
        referenceWidth: state.referenceWidth,
        sheetCollapsed: state.sheetCollapsed,
        referenceCollapsed: state.referenceCollapsed,
        arrangement: state.arrangement,
        layoutPromptShown: state.layoutPromptShown,
      }),
    },
  ),
);
