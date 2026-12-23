import { ReactNode } from "react";

import { Box } from "ui/primitives";

export interface SheetFirstPageProps {
  /** What sits above the tabs: the character and their rolls, or the game's name. */
  band: ReactNode;
  /** The tab card, its last tab the notes. */
  children: ReactNode;
}

/**
 * The Sheet First game page's main column, for a character's sheet or the
 * game's overview: a band across the top, then the tab card. It lays out by
 * its own width (a container query), never the window's.
 */
export function SheetFirstPage(props: SheetFirstPageProps) {
  const { band, children } = props;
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
        {band}
      </Box>
      {children}
    </Box>
  );
}
