import { ReactNode } from "react";

import { css, cx } from "styled-system/css";

import { PageWidth, contentRailStyles } from "../shared/contentRail";
import { gameRailFrameStyles, gameRailMarginStyles } from "./gameRailMargins";

const rootStyles = css({
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
});

const sheetStyles = css({
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
  background: "bg.surface",
});

// Scrolling as a whole, the frame and sheet grow with the page. Filling the
// screen, they shrink to it, so columns that scroll on their own stay in
// view. Separate classes, since two atomic `flex` rules would be ordered by
// the stylesheet rather than by `cx`.
const growStyles = css({ flex: "1 0 auto" });
const fillStyles = css({ flex: "1 1 auto", minHeight: 0 });

export interface GamePageFrameProps {
  /** The game's page tabs, as GameLayout takes them. */
  tabs?: ReactNode;
  /** The page itself, such as a `PageContent` at its own reading width. */
  children: ReactNode;
  /** The sheet's width, as GameLayout's: xl (1440px) by default. */
  maxWidth?: PageWidth;
  /**
   * Fill the screen rather than scroll as a whole (give AppShell `fill`), for
   * a page whose columns scroll on their own.
   */
  fill?: boolean;
  className?: string;
}

/**
 * A game page that scrolls as a whole, such as adding a character: the
 * game's tabs and the page on one sheet of GameLayout's width, bordered,
 * with its dark margins beyond. The content inside keeps its own width.
 * With `fill`, the sheet is the screen's height instead.
 */
export function GamePageFrame(props: GamePageFrameProps) {
  const { tabs, children, maxWidth = "xl", fill, className } = props;
  return (
    <div
      className={cx(
        rootStyles,
        fill ? fillStyles : growStyles,
        gameRailMarginStyles[maxWidth],
        className,
      )}
    >
      <div
        className={cx(
          contentRailStyles({ maxWidth }),
          sheetStyles,
          fill ? fillStyles : growStyles,
          gameRailFrameStyles[maxWidth],
        )}
      >
        {tabs}
        {children}
      </div>
    </div>
  );
}
