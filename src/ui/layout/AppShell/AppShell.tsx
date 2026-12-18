import { ReactNode, useState } from "react";

import { css, cx } from "styled-system/css";

import { SkipLink } from "../SkipLink";
import { MAIN_CONTENT_ID } from "../shared/shell";
import { EditingToolbarSlotContext } from "./editingToolbarSlotContext";

const shellStyles = css({
  boxSizing: "border-box",
  // The layout's breakpoints read this container (see shared/shell.ts).
  containerType: "inline-size",
  containerName: "shell",
  position: "relative",
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  minHeight: "var(--app-shell-height, 100dvh)",
  background: "bg.canvas",
  color: "fg.default",
  fontFamily: "body",
});

/**
 * The grid switches on the shell's own width, which a container cannot
 * query, so it sits one level in.
 */
const frameStyles = css({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  minHeight: "inherit",
});

/** Without a rail the page keeps the one column, or it would shrink to fit. */
const frameWithRailStyles = css({
  "@container shell (min-width: 600px)": {
    gridTemplateColumns: "auto minmax(0, 1fr)",
  },
});

const fillStyles = css({
  height: "var(--app-shell-height, 100dvh)",
  "& [data-part=frame]": { height: "100%" },
  "& [data-part=column]": { height: "100%", minHeight: 0 },
  // The page scrolls here rather than in the document, so the bars'
  // scroll padding (see globalCss) applies here too.
  "& [data-part=main]": {
    minHeight: 0,
    overflow: "auto",
    scrollPaddingTop: "var(--top-bar-height, 0px)",
    scrollPaddingBottom: "var(--bottom-nav-height, 0px)",
  },
});

/**
 * While a phone edits long text the shell is the one thing that scrolls, as
 * tall as the space above the keyboard, with both bars in the flow. The page
 * is always taller than that, so a swipe scrolls the shell and never pans
 * the window behind the keyboard; the extra room lets the text hold its
 * place as the toolbar arrives above it.
 */
const textEditingStyles = css({
  _textEditing: {
    display: "block",
    position: "fixed",
    insetInline: 0,
    top: 0,
    height: "var(--text-editing-height, 100dvh)",
    minHeight: 0,
    overflowY: "auto",
    overscrollBehavior: "contain",
    // Whatever is scrolled into view stops below the toolbar.
    scrollPaddingTop: "16",
    "& [data-part=frame]": {
      height: "auto",
      minHeight: "calc(var(--app-shell-height, 100dvh) + token(spacing.16))",
    },
    "& [data-part=column]": { height: "auto", minHeight: "inherit" },
    "& [data-part=main]": { minHeight: "auto", overflow: "visible" },
  },
});

/** Takes no box, so a toolbar in it sticks for the whole of the shell. */
const toolbarSlotStyles = css({ display: "contents" });

const railSlotStyles = css({
  display: "none",
  "@container shell (min-width: 600px)": { display: "block" },
});

const columnStyles = css({
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
  minHeight: "inherit",
});

const mainStyles = css({
  display: "flex",
  flexDirection: "column",
  flex: "1 1 auto",
  minWidth: 0,
  background: "bg.surface",
  outline: "none",
});

const bottomSlotStyles = css({
  position: "sticky",
  bottom: 0,
  zIndex: "sticky",
  flex: "none",
  _textEditing: { position: "static" },
  "@container shell (min-width: 600px)": { display: "none" },
});

export interface AppShellProps {
  /** The NavRail, shown on wide screens (600px and up). */
  rail?: ReactNode;
  /**
   * The NavBar. It renders inside `<main>`, so the page's h1 in it is where
   * route focus lands.
   */
  topBar?: ReactNode;
  /** The MobileNav bottom bar, shown on phones (below 600px). */
  bottomNav?: ReactNode;
  /** The page. */
  children?: ReactNode;
  /**
   * Fill the screen exactly, with the page scrolling inside its own regions
   * (the game page's columns). Otherwise the document scrolls.
   */
  fill?: boolean;
  /** The id of `<main>`, the skip link's target. */
  mainId?: string;
  /**
   * Moves focus when the skip link is used, such as to the page's heading
   * past a bar inside `<main>`. Without it, focus goes to `<main>`.
   */
  onSkip?: (main: HTMLElement) => void;
  skipLinkLabel?: string;
  className?: string;
}

/**
 * The app's frame: a skip link, the NavRail beside the page on wide
 * screens, and the MobileNav under it on phones. The shell is a size
 * container named `shell` whose width drives every layout component inside
 * it, so the switch at 600px needs no script.
 *
 * While a phone edits long text (`TEXT_EDITING_ATTRIBUTE`) the shell shrinks
 * to fit above the keyboard and scrolls as one column, bars included.
 *
 * Its height is `--app-shell-height` (100dvh by default); set the variable
 * to fit it in a frame.
 */
export function AppShell(props: AppShellProps) {
  const {
    rail,
    topBar,
    bottomNav,
    children,
    fill = false,
    mainId = MAIN_CONTENT_ID,
    skipLinkLabel,
    onSkip,
    className,
  } = props;
  const [toolbarSlot, setToolbarSlot] = useState<HTMLElement | null>(null);

  return (
    <div
      className={cx(
        "ui-root",
        shellStyles,
        fill && fillStyles,
        textEditingStyles,
        className,
      )}
    >
      <SkipLink
        targetId={mainId}
        label={skipLinkLabel}
        onClick={(event) => {
          const main = onSkip && document.getElementById(mainId);
          if (!main) return;
          event.preventDefault();
          onSkip(main);
        }}
      />
      <div ref={setToolbarSlot} className={toolbarSlotStyles} />
      <div
        className={cx(frameStyles, rail ? frameWithRailStyles : undefined)}
        data-part="frame"
      >
        {rail && <div className={railSlotStyles}>{rail}</div>}
        <div className={columnStyles} data-part="column">
          <main
            id={mainId}
            // Lets the skip link and route focus move focus here.
            tabIndex={-1}
            className={mainStyles}
            data-part="main"
          >
            <EditingToolbarSlotContext.Provider value={toolbarSlot}>
              {topBar}
              {children}
            </EditingToolbarSlotContext.Provider>
          </main>
          {bottomNav && <div className={bottomSlotStyles}>{bottomNav}</div>}
        </div>
      </div>
    </div>
  );
}
