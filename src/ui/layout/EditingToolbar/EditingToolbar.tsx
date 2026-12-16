import { MouseEventHandler, ReactNode, forwardRef, useRef } from "react";

import { Toolbar } from "ui/components/Toolbar";
import { useScrollFade } from "ui/hooks/useScrollFade";

import { css } from "styled-system/css";

const barStyles = css({
  // Moved down from the top of its scroller by a transform, so it stays in
  // view; see `pinned`.
  transformOrigin: "left top",
  background: "bg.surface",
  // A rule that only shows while pinned, so pinning moves nothing.
  borderBottom: "1px solid transparent",
  // The strip scrolls; whatever is at its end stays put.
  display: "flex",
  alignItems: "center",
  gap: "2",
  paddingInline: "2",
  // 2px around the 44px controls keeps the pinned bar small above the
  // keyboard.
  paddingBlock: "0.5",
  "&[data-editing-toolbar-pinned]": {
    position: "sticky",
    top: 0,
    // Above the content it scrolls over.
    zIndex: "sticky",
    borderBottomColor: "border.subtle",
  },
});

const endStyles = css({
  flex: "none",
  "& button": { minHeight: "touch" },
});

const stripStyles = css({
  flex: "1 1 auto",
  minWidth: 0,
  overflowX: "auto",
  scrollbarWidth: "none",
  "&::-webkit-scrollbar": { display: "none" },
  // Faded at an edge while more of the row lies past it. The mask is on the
  // scroller, so it never takes a tap.
  "&[data-overflow-start]": {
    maskImage: "linear-gradient(to right, transparent, #000 24px)",
  },
  "&[data-overflow-end]": {
    maskImage: "linear-gradient(to right, #000 calc(100% - 24px), transparent)",
  },
  // 44px targets whatever the pointer: the bar is only ever on a phone.
  "& button": { minWidth: "touch", minHeight: "touch" },
  "&[data-overflow-start][data-overflow-end]": {
    maskImage:
      "linear-gradient(to right, transparent, #000 24px, #000 calc(100% - 24px), transparent)",
  },
});

export interface EditingToolbarProps {
  /** Names the toolbar, such as "Formatting". */
  "aria-label": string;
  /**
   * Sticks to the top of the box that scrolls it, with a rule under it, for
   * while its editor is being edited. Otherwise it sits in place and scrolls
   * away with the text. While a toolbar is pinned, bars marked with
   * `unstickWhileEditing` (ui/styles) stop sticking.
   */
  pinned?: boolean;
  /**
   * Whether an on-screen keyboard is up while pinned. Bars marked with
   * `unstickWhileKeyboardOpen` (ui/styles) stop sticking only then.
   */
  keyboardOpen?: boolean;
  /** Toolbar controls, which are 44px on a touch screen. */
  children?: ReactNode;
  /**
   * Shown after the toolbar, outside its scrolling strip, so it is always
   * in reach, such as a "Done" button.
   */
  end?: ReactNode;
  /**
   * Called for a press anywhere on the bar, such as to keep an editor's
   * focus (and the keyboard) by preventing the default.
   */
  onMouseDown?: MouseEventHandler<HTMLDivElement>;
}

/**
 * A phone editor's toolbar, placed above the text it edits. Controls that
 * don't fit scroll sideways with a fade at the clipped edge.
 *
 * Put it in the same scrolling box as the text so `pinned` can stick it to
 * that box's top. While pinned, the page's own top bars stop sticking
 * (`unstickWhileEditing` in ui/styles), so the bar is the only one over the
 * text, and bottom bars wait at the end of the page while the keyboard is up
 * (`unstickWhileKeyboardOpen`). Keeping it in view when the browser scrolls
 * the whole page for the keyboard is the caller's: it writes a `transform`
 * to the forwarded element.
 */
export const EditingToolbar = forwardRef<HTMLDivElement, EditingToolbarProps>(
  function EditingToolbar(props, ref) {
    const {
      "aria-label": label,
      pinned,
      keyboardOpen,
      onMouseDown,
      children,
      end,
    } = props;
    const strip = useRef<HTMLDivElement>(null);
    useScrollFade(strip);

    return (
      <div
        ref={ref}
        className={barStyles}
        onMouseDown={onMouseDown}
        data-editing-toolbar-pinned={pinned ? "" : undefined}
        data-editing-toolbar-keyboard={pinned && keyboardOpen ? "" : undefined}
      >
        <Toolbar
          ref={strip}
          variant="plain"
          wrap={false}
          aria-label={label}
          className={stripStyles}
        >
          {children}
        </Toolbar>
        {end && <div className={endStyles}>{end}</div>}
      </div>
    );
  },
);
