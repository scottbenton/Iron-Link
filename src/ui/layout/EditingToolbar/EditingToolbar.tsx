import { MouseEventHandler, ReactNode, forwardRef, useRef } from "react";

import { Toolbar } from "ui/components/Toolbar";
import { useScrollFade } from "ui/hooks/useScrollFade";

import { css } from "styled-system/css";

const barStyles = css({
  position: "sticky",
  top: 0,
  zIndex: "sticky",
  background: "bg.surface",
  borderBottom: "1px solid token(colors.border.subtle)",
  // The strip scrolls; whatever is at its end stays put.
  display: "flex",
  alignItems: "center",
  gap: "2",
  paddingInline: "2",
  paddingBlock: "1.5",
  "&[hidden]": { display: "none" },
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
  /** Hidden, the bar takes no space and leaves the tab order. */
  hidden?: boolean;
  /** Toolbar controls, which are 44px whatever the pointer. */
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
 * A phone editor's toolbar, sticking to the top of whatever scrolls it, such
 * as an EditingSheet. Controls that don't fit scroll sideways with a fade at
 * the clipped edge.
 */
export const EditingToolbar = forwardRef<HTMLDivElement, EditingToolbarProps>(
  function EditingToolbar(props, ref) {
    const { "aria-label": label, hidden, onMouseDown, children, end } = props;
    const strip = useRef<HTMLDivElement>(null);
    useScrollFade(strip);

    return (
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
        >
          {children}
        </Toolbar>
        {end && <div className={endStyles}>{end}</div>}
      </div>
    );
  },
);
