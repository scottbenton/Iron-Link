// The reference's blocks and the notes fill the room they are given, and
// bring no padding of their own. The sheet's blocks sit in a padded panel.
const FILL_BLOCKS: readonly string[] = [
  "moves",
  "oracles",
  "game-log",
  "second-screen",
  "notes",
];

/** The block fills its panel and scrolls itself, rather than being padded. */
export function fills(block: string): boolean {
  return FILL_BLOCKS.includes(block);
}
