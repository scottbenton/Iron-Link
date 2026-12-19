import { ComponentType } from "react";

import { ErrorBoundary } from "components/ErrorBoundary";

import { CharacterSheetGate } from "pages/games/characterSheet/CharacterSheetGate";

import type { BlockContentProps } from "../blocks/blockContents";
import type { BlockContext } from "../columns";

// The character's own blocks need the character, wherever a layout puts
// them. The game overview's blocks don't.
const CHARACTER_BLOCKS: readonly string[] = [
  "sheet",
  "assets",
  "tracks",
  "legacy",
];

export interface BlockBodyProps {
  block: { id: string; content: ComponentType<BlockContentProps> };
  context: BlockContext;
  open: boolean;
}

// Each block has its own error boundary, so a crash in one block leaves the
// slot's tabs and its other blocks working. Blocks pinned beside the notes
// are the exception: their tabs are part of the notes' strip, so a crash in
// the notes outside an open note takes the pinned tabs with it.
export function BlockBody(props: BlockBodyProps) {
  const { block, context, open } = props;
  const Content = block.content;
  const content = <Content open={open} />;

  return (
    <ErrorBoundary>
      {context === "character" && CHARACTER_BLOCKS.includes(block.id) ? (
        <CharacterSheetGate>{content}</CharacterSheetGate>
      ) : (
        content
      )}
    </ErrorBoundary>
  );
}
