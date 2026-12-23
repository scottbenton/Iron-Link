import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { Plus } from "@phosphor-icons/react";
import { ReactNode, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { CssProp, withCssProp } from "ui/styles/cssProp";

import { css, cx } from "styled-system/css";

import { usePointerSortableSensors } from "../../hooks/usePointerSortableSensors";
import { useScrollFade } from "../../hooks/useScrollFade";
import { useScrollSelectedIntoView } from "../../hooks/useScrollSelectedIntoView";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
} from "../ContextMenu";
import { IconButton } from "../IconButton";
import { SortableList } from "../Sortable";
import { NoteTabChip } from "./NoteTabChip";
import { NoteTabMenuItems } from "./NoteTabMenuItems";
import { SortableNoteTabChip } from "./SortableNoteTabChip";
import type { NoteTab } from "./noteTabTypes";
import { scrollStripStyles } from "./scrollStrip";

const rootStyles = css({
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
  minHeight: 0,
});

const barStyles = css({
  display: "flex",
  alignItems: "center",
  gap: "1",
  flex: "none",
  boxSizing: "border-box",
  padding: "1.5",
  background: "bg.canvas",
  borderBottom: "1px solid token(colors.border.default)",
});

const listStyles = css({
  display: "flex",
  alignItems: "flex-start",
  gap: "1",
  flex: "0 1 auto",
  minWidth: 0,
});

// The closable notes scroll; pinned tabs stay put before them.
const scrollerStyles = css({
  display: "flex",
  gap: "1",
  flex: "0 1 auto",
  minWidth: 0,
  // Room for the open note's ledge, which the scroller would clip.
  paddingBottom: "var(--border-widths-ledge)",
});

const pinnedDividerStyles = css({
  flex: "none",
  alignSelf: "center",
  width: "1px",
  height: "20px",
  marginInline: "1",
  marginBottom: "var(--border-widths-ledge)",
  background: "border.default",
});

const addStyles = css({
  flex: "none",
  marginBottom: "var(--border-widths-ledge)",
});

export interface NoteTabsProps extends CssProp {
  /** The open notes, in order. */
  tabs: NoteTab[];
  /** The open note's id, or null with none open. */
  value: string | null;
  onValueChange: (id: string) => void;
  /**
   * Closes a note. Choose the next note to show here: the strip moves focus
   * to it (or to the add button when none is left) when the close came from
   * the keyboard.
   */
  onClose: (id: string) => void;
  /**
   * Puts a note at `index` among the notes, pinned tabs not counted. With
   * it, notes can be dragged and each has a menu of moves.
   */
  onMove?: (id: string, index: number) => void;
  /** Adds a note. Without it there is no add button. */
  onAdd?: () => void;
  /** Names the strip. */
  "aria-label"?: string;
  /** The add button's name and tooltip. */
  addLabel?: string;
  /** Builds a close button's name from the note's name. */
  closeLabel?: (label: string) => string;
  /** Read after a tab's name when it has unread items, "3 new". */
  unreadLabel?: (count: number) => string;
  /** The panels, one `NoteTabPanel` per tab; or an empty state. */
  children?: ReactNode;
  className?: string;
}

/**
 * The open notes as chips: the open note is a raised card on the canvas
 * strip. Each close button sits beside its tab, for a pointer only: it is
 * kept out of the Tab order and the tablist's accessibility tree, since a
 * tablist holds only tabs. Arrow keys, Home and End move between notes and
 * open them; Delete closes the focused one, which each tab announces as its
 * shortcut; a middle click closes too. The strip scrolls sideways with faded
 * edges and keeps the open note in view. A pinned tab, such as the game log,
 * stays first and in view, and cannot be closed.
 *
 * With `onMove`, a mouse or pen drags a note along the strip, and a right
 * click, long press, Shift+F10 or the Menu key opens its menu: Move Left,
 * Move Right, Move to Start, Move to End and Close. Alt+Shift+Left and Right
 * move the focused note one place. Pinned tabs stay first.
 */
export function NoteTabs(props: NoteTabsProps) {
  const { t } = useTranslation();
  const {
    tabs,
    value,
    onValueChange,
    onClose,
    onMove,
    onAdd,
    "aria-label": ariaLabel = t("ui.note-tabs.label", "Open notes"),
    addLabel = t("ui.note-tabs.add", "New Note"),
    closeLabel = (label: string) =>
      t("ui.note-tabs.close", "Close {{label}}", { label }),
    unreadLabel = (count: number) =>
      t("ui.note-tabs.unread", "{{count}} new", { count }),
    children,
    className,
  } = withCssProp(props);

  const listRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const addRef = useRef<HTMLElement>(null);
  useScrollFade(scrollerRef);
  useScrollSelectedIntoView(
    scrollerRef,
    "[data-note-chip][data-selected]",
    value,
  );
  const sensors = usePointerSortableSensors();

  const pinned = tabs.filter((tab) => tab.pinned);
  const notes = tabs.filter((tab) => !tab.pinned);

  // Tabs that were there before; a new one fades in.
  const seen = useRef<Set<string> | null>(null);
  const isFirstRender = seen.current === null;
  const entering = new Set(
    isFirstRender
      ? []
      : tabs.filter((tab) => !seen.current?.has(tab.id)).map((tab) => tab.id),
  );
  useLayoutEffect(() => {
    seen.current = new Set(tabs.map((tab) => tab.id));
  }, [tabs]);

  // After a close from the keyboard, focus follows to the note now open.
  const refocus = useRef(false);
  // After a move, the moved note scrolls into view.
  const moved = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (moved.current) {
      findTab(listRef.current, moved.current)?.scrollIntoView?.({
        block: "nearest",
        inline: "nearest",
      });
      moved.current = null;
    }
    if (!refocus.current) return;
    refocus.current = false;
    const selected = listRef.current?.querySelector<HTMLElement>(
      "[role=tab][aria-selected=true]",
    );
    (selected ?? addRef.current)?.focus();
  }, [tabs, value]);

  const close = (id: string) => {
    if (pinned.some((tab) => tab.id === id)) return;
    const active = document.activeElement;
    refocus.current = !!active && !!listRef.current?.contains(active);
    onClose(id);
  };

  // The note the context menu is open on, and whether its tab had focus,
  // which it gets back when the menu closes.
  const [menuTabId, setMenuTabId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuTabFocused = useRef(false);
  const menuTarget = useRef<string | null>(null);
  const targetMenuTab = (target: EventTarget) => {
    const chip =
      target instanceof Element ? target.closest("[data-note-chip]") : null;
    const id = chip?.getAttribute("data-tab-id") ?? null;
    menuTabFocused.current = !!chip?.contains(document.activeElement);
    menuTarget.current = id;
    if (id) setMenuTabId(id);
    return id;
  };

  const chipProps = (tab: NoteTab) => ({
    key: tab.id,
    tab,
    selected: tab.id === value,
    entering: entering.has(tab.id),
    closeLabel,
    unreadLabel,
    onClose: close,
  });

  const scroller = onMove ? (
    <SortableList
      ids={notes.map((tab) => tab.id)}
      getName={(id) => notes.find((tab) => tab.id === id)?.label ?? ""}
      onMove={(id, index) => {
        moved.current = id;
        onMove(id, index);
      }}
      orientation="horizontal"
      sensors={sensors}
    >
      <ContextMenu
        open={menuOpen}
        onOpenChange={(open) =>
          setMenuOpen(open && menuTarget.current !== null)
        }
      >
        <ContextMenuTrigger
          ref={scrollerRef}
          role="presentation"
          className={cx(scrollStripStyles, scrollerStyles)}
          onContextMenuCapture={(event) => {
            // Only a note opens the menu, not the strip around it.
            if (!targetMenuTab(event.target)) event.stopPropagation();
          }}
          onTouchStartCapture={(event) => {
            if (!targetMenuTab(event.target)) event.stopPropagation();
          }}
        >
          {notes.map((tab) => (
            <SortableNoteTabChip {...chipProps(tab)} />
          ))}
        </ContextMenuTrigger>
        <ContextMenuContent
          finalFocus={() =>
            (menuTabFocused.current &&
              menuTabId &&
              findTab(listRef.current, menuTabId)) ||
            true
          }
        >
          {menuTabId && <NoteTabMenuItems tabId={menuTabId} onClose={close} />}
        </ContextMenuContent>
      </ContextMenu>
    </SortableList>
  ) : (
    <div
      ref={scrollerRef}
      role="presentation"
      className={cx(scrollStripStyles, scrollerStyles)}
    >
      {notes.map((tab) => (
        <NoteTabChip {...chipProps(tab)} />
      ))}
    </div>
  );

  return (
    <BaseTabs.Root
      value={value}
      onValueChange={(next) => {
        if (typeof next === "string") onValueChange(next);
      }}
      className={cx(rootStyles, className)}
    >
      <div className={barStyles}>
        <BaseTabs.List
          ref={listRef}
          aria-label={ariaLabel}
          activateOnFocus
          className={cx(scrollStripStyles, listStyles)}
        >
          {pinned.map((tab) => (
            <NoteTabChip {...chipProps(tab)} />
          ))}
          {pinned.length > 0 && notes.length > 0 && (
            <span
              role="presentation"
              aria-hidden
              className={pinnedDividerStyles}
            />
          )}
          {scroller}
        </BaseTabs.List>
        {onAdd && (
          <IconButton
            ref={addRef}
            label={addLabel}
            size="sm"
            className={addStyles}
            onClick={onAdd}
          >
            <Plus />
          </IconButton>
        )}
      </div>
      {children}
    </BaseTabs.Root>
  );
}

function findTab(list: HTMLElement | null, id: string) {
  return list?.querySelector<HTMLElement>(
    `[data-tab-id="${CSS.escape(id)}"] [role=tab]`,
  );
}
