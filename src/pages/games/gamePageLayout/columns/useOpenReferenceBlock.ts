import { useBlockLayoutStore } from "stores/blockLayout.store";

import { ReferenceBlockId } from "../blocks/blockLayout";
import { useReferenceSections } from "./columnSections";

/**
 * Sheet First's open reference tab. It is the block open in Notes First's
 * end slot, so switching layouts keeps the same tab open. When that block
 * isn't one of the reference's tabs here (Notes First can put any block in
 * that slot, and Screen can be off), Moves is open.
 */
export function useOpenReferenceBlock(): [
  ReferenceBlockId,
  (block: ReferenceBlockId) => void,
] {
  const sections = useReferenceSections();
  const open = useBlockLayoutStore((state) => state.openBlocks.end);
  const setOpenBlock = useBlockLayoutStore((state) => state.setOpenBlock);

  const active = sections.find((section) => section.id === open)?.id ?? "moves";
  return [active, (block) => setOpenBlock("end", block)];
}
