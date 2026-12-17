import {
  MouseEventHandler,
  ReactNode,
  forwardRef,
  useContext,
  useRef,
} from "react";
import { createPortal } from "react-dom";

import { Toolbar } from "ui/components/Toolbar";
import { useScrollFade } from "ui/hooks/useScrollFade";

import { css } from "styled-system/css";

import { EditingToolbarSlotContext } from "../AppShell/editingToolbarSlotContext";

const barStyles = css({
  position: "sticky",
  top: 0,
  zIndex: "sticky",
  flex: "none",
  background: "bg.surface",
  borderBottom: "1px solid token(colors.border.default)",
  // The strip scrolls; whatever is at its end stays put.
  display: "flex",
  alignItems: "center",
  gap: "2",
  paddingInline: "2",
  paddingBlock: "1.5",
  // Only its strip drags, sideways: a swipe up or down on a bar already at
  // the top would pan the window behind the keyboard.
  touchAction: "pan-x",
  "&[hidden]": { display: "none" },
});

// 44px targets whatever the pointer: the bar is only ever on a phone.
const endStyles = css({
  flex: "none",
  marginInlineStart: "auto",
  "& button": { minHeight: "touch" },
});
const replacementStyles = css({
  flex: "1 1 auto",
  minWidth: 0,
  "& button": { minHeight: "touch" },
});

const stripStyles = css({
  flex: "1 1 auto",
  minWidth: 0,
  overflowX: "auto",
  scrollbarWidth: "none",
  "&::-webkit-scrollbar": { display: "none" },
  "&[hidden]": { display: "none" },
  // Faded at an edge while more of the row lies past it. The mask is on the
  // scroller, so it never takes a tap.
  "&[data-overflow-start]": {
    maskImage: "linear-gradient(to right, transparent, #000 24px)",
  },
  "&[data-overflow-end]": {
    maskImage: "linear-gradient(to right, #000 calc(100% - 24px), transparent)",
  },
  "& button": { minWidth: "touch", minHeight: "touch" },
  "&[data-overflow-start][data-overflow-end]": {
    maskImage:
      "linear-gradient(to right, transparent, #000 24px, #000 calc(100% - 24px), transparent)",
  },
});

export interface EditingToolbarProps {
  /** Names the toolbar, such as "Formatting". */
  "aria-label": string;
  hidden?: boolean;
  /**
   * Keeps the bar at the top of the screen wherever the page is scrolled,
   * by drawing it at the top of the AppShell. Otherwise it sits where it is
   * placed and sticks once its container reaches the top.
   */
  pinned?: boolean;
  /** Toolbar controls. */
  children?: ReactNode;
  /** Shown in place of the controls, such as a way back to the text. */
  replacement?: ReactNode;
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
 * A phone editor's toolbar, at the top of the screen while the text is
 * edited: the bottom edge is the keyboard's, and Safari floats controls of
 * its own over it. Controls that don't fit scroll sideways with a fade at
 * the clipped edge.
 *
 * It only sticks. Fitting the page above the keyboard is the AppShell's,
 * while the root has `TEXT_EDITING_ATTRIBUTE`.
 */
export const EditingToolbar = forwardRef<HTMLDivElement, EditingToolbarProps>(
  function EditingToolbar(props, ref) {
    const {
      "aria-label": label,
      hidden,
      pinned,
      onMouseDown,
      children,
      replacement,
      end,
    } = props;
    const strip = useRef<HTMLDivElement>(null);
    useScrollFade(strip);
    const slot = useContext(EditingToolbarSlotContext);

    const bar = (
      <div
        ref={ref}
        className={barStyles}
        onMouseDown={onMouseDown}
        hidden={hidden}
      >
        <Toolbar
          ref={strip}
          variant="plain"
          wrap={false}
          aria-label={label}
          className={stripStyles}
          hidden={!!replacement}
        >
          {children}
        </Toolbar>
        {replacement && <div className={replacementStyles}>{replacement}</div>}
        {end && <div className={endStyles}>{end}</div>}
      </div>
    );
    return pinned && slot ? createPortal(bar, slot) : bar;
  },
);
