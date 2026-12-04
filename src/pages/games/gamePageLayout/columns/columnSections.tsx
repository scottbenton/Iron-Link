import { ComponentType, ReactNode } from "react";
import { useTranslation } from "react-i18next";

import {
  CardsIcon,
  ChatsCircleIcon,
  DiceFiveIcon,
  FlagBannerIcon,
  HandFistIcon,
  IdentificationCardIcon,
  MonitorIcon,
  NoteIcon,
  UsersThreeIcon,
} from "ui/icons";
import type { LayoutSection } from "ui/layout";

import { useSecondScreenFeature } from "hooks/advancedFeatures/useSecondScreenFeature";

import { ReferenceTabs } from "stores/appState.store";
import type {
  CharacterSheetSection,
  GameOverviewSection,
} from "stores/gamePageLayout.store";

import {
  AssetsContent,
  CharacterSheetContent,
  GameLogContent,
  GameOverviewContent,
  MovesContent,
  NotesContent,
  OraclesContent,
  SecondScreenContent,
  TracksContent,
} from "../blocks/blockContents";
import type { BlockContentProps } from "../blocks/blockContents";
import { BlockId } from "../blocks/blockLayout";

export interface ColumnSection<Id extends string> extends LayoutSection {
  id: Id;
}

/** A character's page or the game's page. */
export type BlockContext = "character" | "game";

/** One tab's worth of content, wherever a layout puts it. */
export interface BlockDefinition {
  id: BlockId;
  /** The id this block's tab has always had in its column. */
  sectionId: string;
  title: string;
  icon: ReactNode;
  /** Whether this block can show at all on this device. */
  available: boolean;
  content: ComponentType<BlockContentProps>;
}

/**
 * Every block the game page can show, with its title, icon, the id its tab
 * has had in its column, and its content. The titles differ by context only
 * for the first block: Overview on a character's page, Characters on the
 * game's.
 */
export function useBlocks(context: BlockContext): BlockDefinition[] {
  const { t } = useTranslation();
  const showSecondScreen = useSecondScreenFeature();
  const character = context === "character";

  return [
    {
      id: "sheet",
      sectionId: character ? "overview" : "characters",
      title: character
        ? t("character.character-sidebar.overview", "Overview")
        : t("character.character-sidebar.characters", "Characters"),
      icon: character ? <IdentificationCardIcon /> : <UsersThreeIcon />,
      available: true,
      content: character ? CharacterSheetContent : GameOverviewContent,
    },
    {
      id: "assets",
      sectionId: "assets",
      title: t("character.character-sidebar.assets", "Assets"),
      icon: <CardsIcon />,
      available: true,
      content: AssetsContent,
    },
    {
      id: "tracks",
      sectionId: "tracks",
      title: t("character.character-sidebar.tracks", "Tracks"),
      icon: <FlagBannerIcon />,
      available: true,
      content: TracksContent,
    },
    {
      id: "moves",
      sectionId: ReferenceTabs.Moves,
      title: t("character.reference-sidebar-moves", "Moves"),
      icon: <HandFistIcon />,
      available: true,
      content: MovesContent,
    },
    {
      id: "oracles",
      sectionId: ReferenceTabs.Oracles,
      title: t("character.reference-sidebar-oracles", "Oracles"),
      icon: <DiceFiveIcon />,
      available: true,
      content: OraclesContent,
    },
    {
      id: "game-log",
      sectionId: ReferenceTabs.GameLog,
      title: t("character.reference-sidebar-game-log", "Game Log"),
      icon: <ChatsCircleIcon />,
      available: true,
      content: GameLogContent,
    },
    {
      id: "second-screen",
      sectionId: ReferenceTabs.SecondScreen,
      title: t("character.reference-sidebar-second-screen-tab", "Screen"),
      icon: <MonitorIcon />,
      available: showSecondScreen,
      content: SecondScreenContent,
    },
    {
      id: "notes",
      sectionId: "notes",
      title: t("game.notes", "Notes"),
      icon: <NoteIcon />,
      available: true,
      content: NotesContent,
    },
  ];
}

// A character's column and the game overview column hold the same blocks.
// The sheet block's title and content are what differ between them.
const SHEET_BLOCKS: readonly BlockId[] = ["sheet", "assets", "tracks"];

const REFERENCE_BLOCKS: readonly BlockId[] = [
  "moves",
  "oracles",
  "game-log",
  "second-screen",
];

// The sections a column has always shown, read from the registry so there is
// one list of tabs. A block that isn't available is left out here.
function sectionsFor<Id extends string>(
  blocks: BlockDefinition[],
  ids: readonly BlockId[],
): ColumnSection<Id>[] {
  return ids.flatMap((id) => {
    const block = blocks.find((candidate) => candidate.id === id);
    if (!block || !block.available) return [];
    return [
      {
        id: block.sectionId as Id,
        title: block.title,
        icon: block.icon,
      },
    ];
  });
}

export function useCharacterSheetSections(): ColumnSection<CharacterSheetSection>[] {
  return sectionsFor<CharacterSheetSection>(
    useBlocks("character"),
    SHEET_BLOCKS,
  );
}

export function useGameOverviewSections(): ColumnSection<GameOverviewSection>[] {
  return sectionsFor<GameOverviewSection>(useBlocks("game"), SHEET_BLOCKS);
}

export function useReferenceSections(): ColumnSection<ReferenceTabs>[] {
  // The reference's blocks are the same on a character's page and the game's.
  return sectionsFor<ReferenceTabs>(useBlocks("character"), REFERENCE_BLOCKS);
}
