import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { Plus, X } from "@phosphor-icons/react";
import { KeyboardEvent, ReactNode, useLayoutEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { CssProp, withCssProp } from "ui/styles/cssProp";
import { unstickWhileEditing } from "ui/styles/editingToolbar";
import { focusRing } from "ui/styles/focus";
import { ledgeLayers } from "ui/styles/ledge";

import { css, cx } from "styled-system/css";

import { useScrollFade } from "../../hooks/useScrollFade";
import { useScrollSelectedIntoView } from "../../hooks/useScrollSelectedIntoView";
import { IconButton } from "../IconButton";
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
  "&[data-sticky]": {
    position: "sticky",
    top: "var(--top-bar-height, 0px)",
    zIndex: "sticky",
  },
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

const unreadStyles = css({
  display: "inline-grid",
  placeItems: "center",
  minWidth: "18px",
  height: "18px",
  paddingInline: "1",
  boxSizing: "border-box",
  borderRadius: "full",
  background: "accent.solid",
  color: "accent.onSolid",
  fontSize: "2xs",
  fontWeight: "bold",
  fontVariantNumeric: "tabular-nums",
  lineHeight: "none",
});

const chipStyles = css({
  position: "relative",
  flex: "none",
  display: "inline-flex",
  alignItems: "center",
  boxSizing: "border-box",
  // The section tabs' well height, so the notes bar and the columns' tab
  // wells line up: 34px chips, 44px on touch.
  minHeight: "34px",
  _touch: { minHeight: "touch" },
  border: "1px solid transparent",
  borderRadius: "md",
  transition: "background-color token(durations.fast) linear",
  _hover: { background: "overlay.hover" },
  "&[data-selected]": {
    ...ledgeLayers(),
    "--ledge-face": "{colors.bg.surface}",
    "--ledge-border": "{colors.border.default}",
    "--ledge-edge": "{colors.border.edge}",
  },
  "&[data-entering]": {
    animation: "fadeIn token(durations.normal) token(easings.out)",
  },
});

const tabStyles = css({
  display: "block",
  maxWidth: "16rem",
  boxSizing: "border-box",
  margin: 0,
  border: 0,
  background: "transparent",
  cursor: "pointer",
  paddingBlock: "7px 8px",
  paddingInlineStart: "3",
  paddingInlineEnd: "32px",
  borderRadius: "inherit",
  color: "fg.muted",
  fontFamily: "body",
  fontWeight: "semibold",
  fontSize: "sm",
  lineHeight: "1.2",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
  userSelect: "none",
  WebkitTapHighlightColor: "transparent",
  transition: "color token(durations.fast) linear",
  outline: "none",
  _hover: { color: "fg.default" },
  "&[aria-selected=true]": { color: "fg.default" },
  _focusVisible: focusRing.inset,
  _touch: { paddingBlock: "12px", paddingInline: "14px 44px" },
  // A pinned tab has no close button to make room for.
  "[data-pinned] > &": {
    paddingInlineEnd: "3",
    _touch: { paddingInlineEnd: "14px" },
  },
});

const closeStyles = css({
  position: "absolute",
  right: "5px",
  top: "50%",
  translate: "0 -50%",
  display: "grid",
  placeItems: "center",
  boxSizing: "border-box",
  width: "22px",
  height: "22px",
  padding: 0,
  margin: 0,
  border: 0,
  borderRadius: "xs",
  background: "transparent",
  color: "fg.subtle",
  cursor: "pointer",
  opacity: 0,
  transition:
    "opacity token(durations.fast) linear, background-color token(durations.fast) linear",
  outline: "none",
  "& svg": { width: "icon.sm", height: "icon.sm" },
  _hover: { background: "overlay.hover", color: "fg.default", opacity: 1 },
  _pressed: { background: "overlay.pressed" },
  _focusVisible: {
    opacity: 1,
    ...focusRing.inset,
  },
  "[data-note-chip]:hover > &, [data-note-chip][data-selected] > &": {
    opacity: 1,
  },
  "@media (hover: none)": { opacity: 1 },
  _touch: { width: "36px", height: "36px", right: "4px" },
});

const addStyles = css({
  flex: "none",
  marginBottom: "var(--border-widths-ledge)",
});

const labelWithIconStyles = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "1.5",
  "& svg": { flex: "none", width: "icon.md", height: "icon.md" },
});

export interface NoteTab {
  /** The tab's value, matched by a `NoteTabPanel`. */
  id: string;
  /** The note's name. Also names its close button. */
  label: string;
  /** An icon before the name, such as a folder or a world. */
  icon?: ReactNode;
  /**
   * Keeps the tab open: it has no close button, sits before the notes
   * (outside their scrolling strip, so it stays in view) and Delete and a
   * middle click leave it alone. For the game log.
   */
  pinned?: boolean;
  /** New items since it was last open, drawn as a count after the name. */
  unread?: number;
}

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
  /**
   * Sticks the strip under the page's top bar as the page scrolls, for
   * panels that scroll with the page (`NoteTabPanel`'s `scrollsWithPage`).
   * It stops sticking while an editing toolbar is pinned, which then has the
   * top of the screen to itself.
   */
  sticky?: boolean;
  /** The panels, one `NoteTabPanel` per tab; or an empty state. */
  children?: ReactNode;
  className?: string;
}

/**
 * The open notes as chips: the open note is a raised card on the canvas
 * strip. Each close button is a sibling of its tab, never inside it, so
 * screen readers reach both (CLAUDE.md, Notes). Arrow keys, Home and End
 * move between notes and open them; Delete closes the focused one; a
 * middle click closes too. The strip scrolls sideways with faded edges and
 * keeps the open note in view. A pinned tab, such as the game log, stays
 * first and in view, and cannot be closed.
 */
export function NoteTabs(props: NoteTabsProps) {
  const { t } = useTranslation();
  const {
    tabs,
    value,
    onValueChange,
    onClose,
    onAdd,
    "aria-label": ariaLabel = t("ui.note-tabs.label", "Open notes"),
    addLabel = t("ui.note-tabs.add", "New Note"),
    closeLabel = (label: string) =>
      t("ui.note-tabs.close", "Close {{label}}", { label }),
    unreadLabel = (count: number) =>
      t("ui.note-tabs.unread", "{{count}} new", { count }),
    sticky,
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
  useLayoutEffect(() => {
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

  const onTabKeyDown = (event: KeyboardEvent<HTMLElement>, id: string) => {
    if (event.key === "Delete") {
      event.preventDefault();
      close(id);
    }
  };

  const renderTab = (tab: NoteTab) => {
    const selected = tab.id === value;
    const unread = !selected && tab.unread ? tab.unread : 0;
    const label = (
      <>
        {tab.label}
        {unread > 0 && (
          <span className={unreadStyles} aria-hidden>
            {unread}
          </span>
        )}
      </>
    );
    return (
      <span
        key={tab.id}
        role="presentation"
        data-note-chip=""
        data-pinned={tab.pinned || undefined}
        data-selected={selected || undefined}
        data-entering={entering.has(tab.id) || undefined}
        className={chipStyles}
      >
        <BaseTabs.Tab
          value={tab.id}
          className={tabStyles}
          aria-label={
            unread > 0 ? `${tab.label}, ${unreadLabel(unread)}` : undefined
          }
          onKeyDown={(event) => onTabKeyDown(event, tab.id)}
          onMouseDown={(event) => {
            // Stops the middle button's autoscroll.
            if (event.button === 1) event.preventDefault();
          }}
          onAuxClick={(event) => {
            if (event.button === 1) close(tab.id);
          }}
        >
          {tab.icon || unread > 0 ? (
            <span className={labelWithIconStyles}>
              {tab.icon}
              {label}
            </span>
          ) : (
            tab.label
          )}
        </BaseTabs.Tab>
        {!tab.pinned && (
          <button
            type="button"
            className={closeStyles}
            aria-label={closeLabel(tab.label)}
            // One Tab stop per strip: the open note and its close.
            tabIndex={selected ? 0 : -1}
            onClick={() => close(tab.id)}
          >
            <X weight="bold" aria-hidden />
          </button>
        )}
      </span>
    );
  };

  return (
    <BaseTabs.Root
      value={value}
      onValueChange={(next) => {
        if (typeof next === "string") onValueChange(next);
      }}
      className={cx(rootStyles, className)}
    >
      <div
        className={cx(barStyles, sticky && unstickWhileEditing)}
        data-sticky={sticky || undefined}
      >
        <BaseTabs.List
          ref={listRef}
          aria-label={ariaLabel}
          activateOnFocus
          className={cx(scrollStripStyles, listStyles)}
        >
          {pinned.map(renderTab)}
          {pinned.length > 0 && notes.length > 0 && (
            <span
              role="presentation"
              aria-hidden
              className={pinnedDividerStyles}
            />
          )}
          <div
            ref={scrollerRef}
            role="presentation"
            className={cx(scrollStripStyles, scrollerStyles)}
          >
            {notes.map(renderTab)}
          </div>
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
