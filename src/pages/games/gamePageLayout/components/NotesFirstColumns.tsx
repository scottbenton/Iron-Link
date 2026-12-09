import { ReactNode, useEffect } from "react";
import { useTranslation } from "react-i18next";

import { ErrorBoundary } from "components/ErrorBoundary";

import { BookOpenIcon, UserIcon, UsersThreeIcon } from "ui/icons";
import { GameLayout, GameSidebar } from "ui/layout";

import {
  PageCategory,
  useSendPageViewEvent,
} from "hooks/useSendPageViewEvents";

import { ReferenceTabs, useAppState } from "stores/appState.store";
import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

import { GameType } from "repositories/game.repository";

import {
  BlockId,
  DEFAULT_BLOCK_LAYOUT,
  SLOT_IDS,
  SlotId,
  slotHeadingId,
} from "../blocks/blockLayout";
import { useBlockLayoutStore } from "../blocks/blockLayout.store";
import { BlockContext, BlockDefinition, useBlocks } from "../columns";
import { GamePageTier } from "../hooks/useGamePageTier";
import { useGamePermissions } from "../hooks/usePermissions";
import { SlotContent, SlotSection } from "./SlotContent";

export interface NotesFirstColumnsProps {
  tier: Exclude<GamePageTier, "phone">;
  /** A character's page, rather than the game's overview. */
  onCharacter: boolean;
  tabs: ReactNode;
  banner?: ReactNode;
}

const REFERENCE_TAB_FOR_BLOCK: Partial<Record<BlockId, ReferenceTabs>> = {
  moves: ReferenceTabs.Moves,
  oracles: ReferenceTabs.Oracles,
  "second-screen": ReferenceTabs.SecondScreen,
};

/**
 * The game page from 600px with Notes First: each of the three slots takes
 * its blocks from the player's layout and renders them itself, so the
 * route's element (the character sheet or the game overview) isn't mounted
 * here.
 */
export function NotesFirstColumns(props: NotesFirstColumnsProps) {
  const { tier, onCharacter, tabs, banner } = props;
  const { t } = useTranslation();

  useSendPageViewEvent(
    onCharacter ? PageCategory.GameCharacterSheet : PageCategory.GameOverview,
  );

  const context: BlockContext = onCharacter ? "character" : "game";
  const definitions = useBlocks(context);
  const layout = useBlockLayoutStore((state) => state.layout);
  const openBlocks = useBlockLayoutStore((state) => state.openBlocks);
  const setOpenBlock = useBlockLayoutStore((state) => state.setOpenBlock);
  const gameLayout = useGamePageLayoutStore();

  const gameLogNotificationCount = useAppState(
    (state) => state.gameLogNotificationCount,
  );
  const { gameType } = useGamePermissions();
  const currentReferenceTab = useAppState((state) => state.currentReferenceTab);
  const setCurrentReferenceTab = useAppState(
    (state) => state.setCurrentReferenceTab,
  );

  const byId = new Map(definitions.map((block) => [block.id, block]));
  const availableBlocks = (ids: BlockId[]) =>
    ids
      .map((id) => byId.get(id))
      .filter((block): block is BlockDefinition => !!block?.available);

  const startBlocks = availableBlocks(layout.start);
  const endBlocks = availableBlocks(layout.end);
  // Main has to show something. The only block that can be unavailable is
  // Screen, so a layout that leaves main with only Screen falls back to the
  // default main block rather than an empty column.
  let mainBlocks = availableBlocks(layout.main);
  if (mainBlocks.length === 0) {
    mainBlocks = availableBlocks(DEFAULT_BLOCK_LAYOUT.main);
  }

  const activeIn = (slot: SlotId, blocks: BlockDefinition[]): BlockId => {
    const open = openBlocks[slot];
    return blocks.some((block) => block.id === open)
      ? open
      : (blocks[0]?.id ?? open);
  };
  const active = {
    start: activeIn("start", startBlocks),
    main: activeIn("main", mainBlocks),
    end: activeIn("end", endBlocks),
  };

  // Each slot's open tab is in the layout store. currentReferenceTab follows
  // it, because the Game Log's unread count clears only while that is the
  // Game Log. So it is the log wherever the log is open, or else the open
  // reference block.
  const gameLogActive = SLOT_IDS.some((slot) => active[slot] === "game-log");
  const activeReferenceTab = SLOT_IDS.map((slot) => active[slot])
    .map((id) => REFERENCE_TAB_FOR_BLOCK[id])
    .find((tab) => tab !== undefined);
  useEffect(() => {
    if (gameLogActive) {
      if (currentReferenceTab !== ReferenceTabs.GameLog) {
        setCurrentReferenceTab(ReferenceTabs.GameLog);
      }
    } else if (activeReferenceTab) {
      if (currentReferenceTab !== activeReferenceTab) {
        setCurrentReferenceTab(activeReferenceTab);
      }
    } else if (currentReferenceTab === ReferenceTabs.GameLog) {
      setCurrentReferenceTab(ReferenceTabs.Moves);
    }
  }, [
    activeReferenceTab,
    currentReferenceTab,
    gameLogActive,
    setCurrentReferenceTab,
  ]);

  const sectionsFor = (blocks: BlockDefinition[]): SlotSection[] =>
    blocks.map((block) => ({
      id: block.id,
      title: block.title,
      icon: block.icon,
      unread:
        block.id === "game-log" &&
        gameLogNotificationCount > 0 &&
        gameType !== GameType.Solo
          ? gameLogNotificationCount
          : undefined,
    }));

  const startSections = sectionsFor(startBlocks);
  const mainSections = sectionsFor(mainBlocks);
  const endSections = sectionsFor(endBlocks);

  const slotLabel = (slot: SlotId) => {
    if (slot === "start") {
      return onCharacter
        ? t("character.character-sidebar.sections", "Character Sections")
        : t("game.overview-sidebar.sections", "Game Overview Sections");
    }
    if (slot === "end") {
      return t("character.reference-sidebar-sections", "Reference Sections");
    }
    return t("game.notes", "Notes");
  };

  const slotContent = (slot: SlotId) => {
    const blocks =
      slot === "start" ? startBlocks : slot === "main" ? mainBlocks : endBlocks;
    const sections =
      slot === "start"
        ? startSections
        : slot === "main"
          ? mainSections
          : endSections;
    return (
      <ErrorBoundary>
        <SlotContent
          blocks={blocks}
          sections={sections}
          active={active[slot]}
          onActiveChange={(block) => setOpenBlock(slot, block)}
          label={slotLabel(slot)}
          context={context}
          pinBesideNotes={slot === "main"}
        />
      </ErrorBoundary>
    );
  };

  const pinnable = tier !== "compact";
  const startTitle = onCharacter
    ? t("character.character-sidebar.header", "Character")
    : t("game.overview-sidebar.header", "Game Overview");

  const sidebar = (
    slot: "start" | "end",
    blocks: BlockDefinition[],
    sections: SlotSection[],
  ): GameSidebar | undefined => {
    if (blocks.length === 0) return undefined;
    const start = slot === "start";
    return {
      panels: [
        {
          id: slot,
          title: start ? startTitle : t("game.reference", "Reference"),
          icon: start ? (
            onCharacter ? (
              <UserIcon />
            ) : (
              <UsersThreeIcon />
            )
          ) : (
            <BookOpenIcon />
          ),
          headingId: slotHeadingId(slot),
          sections,
          activeSectionId: active[slot],
          onActiveSectionChange: (id) => setOpenBlock(slot, id as BlockId),
          content: slotContent(slot),
        },
      ],
      width: start ? gameLayout.sheetWidth : gameLayout.referenceWidth,
      onWidthChange: start
        ? gameLayout.setSheetWidth
        : gameLayout.setReferenceWidth,
      collapsed: start
        ? gameLayout.sheetCollapsed
        : gameLayout.referenceCollapsed,
      onCollapsedChange: start
        ? gameLayout.setSheetCollapsed
        : gameLayout.setReferenceCollapsed,
      pinnable,
    };
  };

  return (
    <GameLayout
      banner={banner}
      tabs={tabs}
      stackSidebars={tier !== "wide"}
      main={{
        id: "main",
        title: t("game.notes", "Notes"),
        headingId: slotHeadingId("main"),
        hideTitle: true,
        content: slotContent("main"),
      }}
      startSidebar={sidebar("start", startBlocks, startSections)}
      endSidebar={sidebar("end", endBlocks, endSections)}
    />
  );
}
