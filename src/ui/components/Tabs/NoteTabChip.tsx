import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { X } from "@phosphor-icons/react";
import { CSSProperties, KeyboardEvent, Ref } from "react";

import { focusRing } from "ui/styles/focus";
import { ledgeLayers } from "ui/styles/ledge";

import { css } from "styled-system/css";

import type { SortableItem } from "../Sortable";
import type { NoteTab } from "./noteTabTypes";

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
  // The close button sits beside the tab, not over it.
  paddingInlineEnd: "1",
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
  _touch: { paddingBlock: "12px", paddingInline: "14px 4px" },
  // A pinned tab has no close button to make room for.
  "[data-pinned] > &": {
    paddingInlineEnd: "3",
    _touch: { paddingInlineEnd: "14px" },
  },
});

const closeStyles = css({
  flex: "none",
  display: "grid",
  placeItems: "center",
  boxSizing: "border-box",
  width: "24px",
  height: "24px",
  padding: 0,
  margin: 0,
  marginInlineEnd: "1",
  border: 0,
  borderRadius: "xs",
  background: "transparent",
  color: "fg.subtle",
  cursor: "pointer",
  transition:
    "color token(durations.fast) linear, background-color token(durations.fast) linear",
  outline: "none",
  "& svg": { width: "icon.sm", height: "icon.sm" },
  _hover: { background: "overlay.hover", color: "fg.default" },
  _pressed: { background: "overlay.pressed" },
  "[data-note-chip][data-selected] > &": { color: "fg.muted" },
  _touch: { width: "36px", height: "36px", marginInlineEnd: "1" },
});

const labelWithIconStyles = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "1.5",
  "& svg": { flex: "none", width: "icon.md", height: "icon.md" },
});

export interface NoteTabChipProps {
  tab: NoteTab;
  selected: boolean;
  /** Fades the chip in, for a tab that has just opened. */
  entering: boolean;
  closeLabel: (label: string) => string;
  unreadLabel: (count: number) => string;
  onClose: (id: string) => void;
  /** Shortcuts the tab answers to beyond Delete, for `aria-keyshortcuts`. */
  keyShortcuts?: string;
  /** Called on a key the chip doesn't handle itself. */
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
  /** The chip, which moves while its tab is dragged. */
  chipRef?: Ref<HTMLSpanElement>;
  style?: CSSProperties;
  /** Pointer listeners that drag the tab. */
  dragListeners?: SortableItem["listeners"];
}

/**
 * One open note in the strip: its tab and, unless pinned, the close button
 * beside it, for a pointer only.
 */
export function NoteTabChip(props: NoteTabChipProps) {
  const {
    tab,
    selected,
    entering,
    closeLabel,
    unreadLabel,
    onClose,
    keyShortcuts,
    onKeyDown,
    chipRef,
    style,
    dragListeners,
  } = props;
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
  const shortcuts = tab.pinned
    ? undefined
    : [keyShortcuts, "Delete"].filter(Boolean).join(" ");
  return (
    <span
      ref={chipRef}
      style={style}
      role="presentation"
      data-note-chip=""
      data-tab-id={tab.id}
      data-pinned={tab.pinned || undefined}
      data-selected={selected || undefined}
      data-entering={entering || undefined}
      className={chipStyles}
    >
      <BaseTabs.Tab
        value={tab.id}
        className={tabStyles}
        aria-label={
          unread > 0 ? `${tab.label}, ${unreadLabel(unread)}` : undefined
        }
        aria-keyshortcuts={shortcuts}
        {...dragListeners}
        onKeyDown={(event) => {
          if (event.key === "Delete" && !tab.pinned) {
            event.preventDefault();
            onClose(tab.id);
            return;
          }
          onKeyDown?.(event);
        }}
        onMouseDown={(event) => {
          // Stops the middle button's autoscroll.
          if (event.button === 1) event.preventDefault();
        }}
        onAuxClick={(event) => {
          if (event.button === 1) onClose(tab.id);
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
          aria-hidden
          tabIndex={-1}
          // Leaves focus where it was, never on a hidden button.
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onClose(tab.id)}
        >
          <X weight="bold" aria-hidden />
        </button>
      )}
    </span>
  );
}
