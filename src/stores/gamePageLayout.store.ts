import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const gamePageLayoutLocalStorageKey = "iron-link-game-page-layout";

export type CharacterSheetSection = "overview" | "assets" | "tracks";
export type GameOverviewSection = "characters" | "assets" | "tracks";
/**
 * How the game page arranges itself from 600px: the notes as the main
 * column (the default), or the character sheet (or the game's overview),
 * with the notes as its last tab. Phones have a layout of their own either way.
 */
export type GamePageArrangement = "notesFirst" | "sheetFirst";
export type SheetFirstTab = "assets" | "tracks" | "legacy" | "notes";
export type SheetFirstOverviewTab = GameOverviewSection | "notes";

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
  setSheetWidth: (width: number) => void;
  setReferenceWidth: (width: number) => void;
  setSheetCollapsed: (collapsed: boolean) => void;
  setReferenceCollapsed: (collapsed: boolean) => void;
  setCharacterSection: (section: CharacterSheetSection) => void;
  setOverviewSection: (section: GameOverviewSection) => void;
  setArrangement: (arrangement: GamePageArrangement) => void;
  setSheetFirstTab: (tab: SheetFirstTab) => void;
  setSheetFirstOverviewTab: (tab: SheetFirstOverviewTab) => void;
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
    }),
    {
      name: gamePageLayoutLocalStorageKey,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        sheetWidth: state.sheetWidth,
        referenceWidth: state.referenceWidth,
        sheetCollapsed: state.sheetCollapsed,
        referenceCollapsed: state.referenceCollapsed,
        arrangement: state.arrangement,
      }),
    },
  ),
);
