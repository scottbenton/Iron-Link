import { SheetFirstHeader } from "./SheetFirstHeader";
import { SheetFirstPage } from "./SheetFirstPage";
import { SheetFirstRolls } from "./SheetFirstRolls";
import { SheetFirstTabs } from "./SheetFirstTabs";

/**
 * The character sheet as the Sheet First game page's main column: the
 * character and everything they roll in a band, then the rest of the sheet
 * and the notes behind tabs.
 */
export function SheetFirstSheet() {
  return (
    <SheetFirstPage
      band={
        <>
          <SheetFirstHeader />
          <SheetFirstRolls />
        </>
      }
    >
      <SheetFirstTabs context="character" />
    </SheetFirstPage>
  );
}
