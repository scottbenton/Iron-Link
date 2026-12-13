import { ErrorBoundary } from "components/ErrorBoundary";

import { LayoutSection } from "ui/layout";
import { Box } from "ui/primitives";

import { CharacterSheetGate } from "pages/games/characterSheet/CharacterSheetGate";

import { BlockId } from "../blocks/blockLayout";
import { PinnedBlocks, PinnedBlocksContext } from "../blocks/pinnedBlocks";
import {
  BlockContext,
  BlockDefinition,
  ColumnTabPanel,
  ColumnTabs,
} from "../columns";

export type SlotSection = LayoutSection & { id: BlockId; unread?: number };

// The reference's blocks and the notes fill the room they are given, and
// bring no padding of their own. The sheet's blocks sit in a padded panel.
const FILL_BLOCKS: readonly BlockId[] = [
  "moves",
  "oracles",
  "game-log",
  "second-screen",
  "notes",
];

function fills(block: BlockId): boolean {
  return FILL_BLOCKS.includes(block);
}

// Each block has its own error boundary, so a crash in one block leaves the
// slot's tabs and its other blocks working. Blocks pinned beside the notes
// are the exception: their tabs are part of the notes' strip, so a crash in
// the notes outside an open note takes the pinned tabs with it.
function BlockBody(props: {
  block: BlockDefinition;
  context: BlockContext;
  open: boolean;
}) {
  const { block, context, open } = props;
  const Content = block.content;
  const content = <Content open={open} />;

  // The character's own blocks need the character, wherever a layout puts
  // them. The game overview's blocks don't.
  const needsCharacter =
    context === "character" &&
    (block.id === "sheet" || block.id === "assets" || block.id === "tracks");

  return (
    <ErrorBoundary>
      {needsCharacter ? (
        <CharacterSheetGate>{content}</CharacterSheetGate>
      ) : (
        content
      )}
    </ErrorBoundary>
  );
}

// A block shown without a column strip of its own: alone in its slot, or
// pinned in the notes' strip.
function FramedBlock(props: {
  block: BlockDefinition;
  context: BlockContext;
  open: boolean;
}) {
  const { block } = props;
  const body = <BlockBody {...props} />;
  // Notes lay themselves out. The others keep the padding or the fill
  // they need in a column.
  if (block.id === "notes") return body;
  // A block that fills scrolls here, and the others scroll in whatever
  // holds them, such as a pinned tab's panel. Either way the box is
  // positioned, so that anything positioned absolutely inside it, such as
  // visually hidden text, stays in the block's scroll.
  return fills(block.id) ? (
    <Box height="100%" minHeight="0" overflowY="auto" position="relative">
      {body}
    </Box>
  ) : (
    <Box padding="4" position="relative">
      {body}
    </Box>
  );
}

export interface SlotContentProps {
  blocks: BlockDefinition[];
  sections: SlotSection[];
  active: BlockId;
  onActiveChange: (block: BlockId) => void;
  label: string;
  context: BlockContext;
  /**
   * With Notes among the blocks, the others show as pinned tabs at the
   * start of the notes' own strip, so the slot has one strip of tabs.
   */
  pinBesideNotes?: boolean;
}

/** One slot's blocks: a tab strip when there is more than one. */
export function SlotContent(props: SlotContentProps) {
  const {
    blocks,
    sections,
    active,
    onActiveChange,
    label,
    context,
    pinBesideNotes,
  } = props;

  if (blocks.length === 1) {
    return <FramedBlock block={blocks[0]} context={context} open />;
  }

  const notes = blocks.find((block) => block.id === "notes");
  if (pinBesideNotes && notes) {
    const pinned: PinnedBlocks = {
      blocks: blocks
        .filter((block) => block !== notes)
        .map((block) => ({
          id: block.id,
          label: block.title,
          unread: sections.find((section) => section.id === block.id)?.unread,
          content: (
            <FramedBlock
              block={block}
              context={context}
              open={block.id === active}
            />
          ),
        })),
      open: active,
      onOpenChange: onActiveChange,
    };
    return (
      <PinnedBlocksContext.Provider value={pinned}>
        <BlockBody block={notes} context={context} open={active === "notes"} />
      </PinnedBlocksContext.Provider>
    );
  }

  // Each panel scrolls on its own under the slot's tabs, so the column's
  // scrollbar starts below them. A block that fills also leaves out the
  // panel's padding.
  return (
    <ColumnTabs
      label={label}
      sections={sections}
      value={active}
      onValueChange={(id) => onActiveChange(id as BlockId)}
      fill
    >
      {blocks.map((block) => (
        <ColumnTabPanel
          key={block.id}
          value={block.id}
          fill
          flush={fills(block.id)}
        >
          <BlockBody
            block={block}
            context={context}
            open={block.id === active}
          />
        </ColumnTabPanel>
      ))}
    </ColumnTabs>
  );
}
