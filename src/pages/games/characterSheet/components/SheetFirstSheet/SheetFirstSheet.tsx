import { Box } from "ui/primitives";

import { SheetFirstHeader } from "./SheetFirstHeader";
import { SheetFirstRolls } from "./SheetFirstRolls";
import { SheetFirstTabs } from "./SheetFirstTabs";

/**
 * The character sheet as the Sheet First game page's main column: the
 * character and everything they roll in a band, then the rest of the sheet
 * and the notes behind tabs. It lays out by its own width (a container
 * query), never the window's.
 */
export function SheetFirstSheet() {
  return (
    // At least the column's height, so the tabs' card fills what the band
    // leaves and scrolls inside rather than the page.
    <Box
      display="flex"
      flexDirection="column"
      gap="4"
      minHeight="full"
      width="full"
      maxWidth="1200px"
      marginInline="auto"
      padding="5"
      boxSizing="border-box"
      css={{ containerType: "inline-size", containerName: "sheet" }}
    >
      <Box
        flex="none"
        display="grid"
        gridTemplateColumns="minmax(0, 1fr)"
        gap="4"
      >
        <SheetFirstHeader />
        <SheetFirstRolls />
      </Box>
      <SheetFirstTabs />
    </Box>
  );
}
