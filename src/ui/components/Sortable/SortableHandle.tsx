import {
  KeyboardEvent,
  MouseEvent,
  PointerEvent,
  useRef,
  useState,
} from "react";

import { css, cx } from "styled-system/css";

import { DotsSixVerticalIcon } from "../../icons";
import { CssProp } from "../../styles/cssProp";
import { mergeRefs } from "../../utils/mergeRefs";
import { IconButton } from "../IconButton";
import { Menu, MenuContent } from "../Menu";
import { SortableMoveMenuItems } from "./SortableMoveMenuItems";
import type { SortableItem } from "./useSortableItem";
import { useSortableList } from "./useSortableList";

// No touch-action, so a drag on a touch screen moves the item rather than
// scrolling the page.
const handleStyles = css({ cursor: "grab", touchAction: "none" });
const draggingStyles = css({ cursor: "grabbing" });

export interface SortableHandleProps extends CssProp {
  /** The item, from `useSortableItem`. */
  item: SortableItem;
  /** The handle's name, such as "Move Session 3". */
  label: string;
  disabled?: boolean;
  className?: string;
}

/**
 * The handle that reorders an item in a SortableList. Dragging it, or Space
 * and the arrow keys, moves the item; a click, a tap or Enter opens a menu
 * of moves (Move Up, Move to Top, ...), so it can be reordered without
 * dragging. Focus comes back to the handle after a move.
 */
export function SortableHandle(props: SortableHandleProps) {
  const { item, label, disabled, className, css: cssProp } = props;
  const { ids, orientation, move } = useSortableList();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLElement | null>(null);
  // Space starts and drops a keyboard drag. The click a browser fires when
  // Space is let go must not open the menu as well.
  const spaceDown = useRef(false);

  const index = ids.indexOf(item.id);
  // dnd-kit's role description is an untranslated "sortable"; the handle is
  // a button that opens a menu.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { "aria-roledescription": _roleDescription, ...attributes } =
    item.attributes;
  const listeners = item.listeners ?? {};

  return (
    <>
      <IconButton
        ref={mergeRefs(item.setActivatorNodeRef, buttonRef)}
        {...attributes}
        {...listeners}
        label={label}
        size="sm"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cx(
          handleStyles,
          item.isDragging && draggingStyles,
          className,
        )}
        css={cssProp}
        onKeyDown={(event: KeyboardEvent<HTMLElement>) => {
          if (event.key === " ") spaceDown.current = true;
          listeners.onKeyDown?.(event);
        }}
        onKeyUp={(event: KeyboardEvent<HTMLElement>) => {
          if (event.key === " ") {
            setTimeout(() => {
              spaceDown.current = false;
            });
          }
        }}
        onPointerDown={(event: PointerEvent<HTMLElement>) => {
          spaceDown.current = false;
          listeners.onPointerDown?.(event);
        }}
        onClick={(event: MouseEvent<HTMLElement>) => {
          if (spaceDown.current || item.isDragging || index < 0) {
            event.preventDefault();
            return;
          }
          setOpen(true);
        }}
      >
        <DotsSixVerticalIcon />
      </IconButton>
      <Menu open={open} onOpenChange={setOpen}>
        <MenuContent anchor={buttonRef} finalFocus={buttonRef} align="start">
          <SortableMoveMenuItems
            index={index}
            count={ids.length}
            orientation={orientation}
            onMove={(toIndex) => move(item.id, toIndex)}
          />
        </MenuContent>
      </Menu>
    </>
  );
}
