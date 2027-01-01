import { EditorContent, Editor as TTEditor } from "@tiptap/react";
import { CSSProperties, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { VisuallyHidden } from "ui/components/VisuallyHidden";
import { Box } from "ui/primitives";
import { flowContentStyles } from "ui/styles/flowContent";

import { EDITOR_TEXT_ATTRIBUTE } from "./editorText";
import type {
  RichTextToolbarProps,
  SecretsToolbarState,
} from "./richTextToolbar";
import { ToolbarClearanceContext } from "./toolbarClearance";

// ProseMirror's default scroll margin.
const DEFAULT_SCROLL_MARGIN = 5;
// Room kept under the caret on a phone, so the line being written isn't
// tight against the keyboard.
const PHONE_CARET_ROOM = 32;

// The fraction of --text-editing-height a note can scroll past its last line.
// That is the visible height above a phone keyboard while editing, and the
// window height (100dvh) otherwise.
const SCROLL_PAST_END_FRACTION = 0.4;

export interface EditorProps {
  outlined?: boolean;
  editable?: boolean;
  editor: TTEditor | null;
  // The editor the toolbar acts on, when it isn't `editor`: a secret block
  // holding the caret.
  toolbarEditor?: TTEditor | null;
  secrets?: SecretsToolbarState;
  Toolbar: React.FC<RichTextToolbarProps>;
  saving?: boolean;
  // The last save failed, and nothing has saved since.
  saveFailed?: boolean;
  minHeight?: number;
  // Pad the text on both sides by the notes pane's gutter. Without it the
  // text only keeps room on the right, on wider screens.
  inset?: boolean;
  // Grow the text to fill the rest of a flex column, so the whole space below
  // the toolbar takes a click. minHeight is then the text's smallest height.
  fill?: boolean;
  // Names the text in a link before the toolbar ("Skip to note text"), which
  // an editable editor gets so keyboard and screen reader users need not
  // step through every formatting button first. The editor's accessible
  // name is set where the editor is created.
  label?: string;
  // Let an editable editor's text scroll past its last line, so the end of a
  // long note can be brought up the screen.
  scrollPastEnd?: boolean;
}

// Hidden until focused, like Skip to Content.
const skipLinkStyles = {
  position: "absolute",
  zIndex: 1,
  margin: "2",
  "&:not(:focus-within)": {
    width: "1px",
    height: "1px",
    padding: 0,
    margin: "-1px",
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
    clipPath: "inset(50%)",
    whiteSpace: "nowrap",
    border: 0,
  },
} as const;

const savingStyles = {
  position: "absolute",
  top: "2",
  right: "2",
  zIndex: 1,
  paddingInline: "1.5",
  borderRadius: "sm",
  border: "1px solid token(colors.border.subtle)",
  background: "bg.surface",
  color: "fg.muted",
  fontSize: "xs",
  opacity: 0,
  transition:
    "opacity token(durations.normal) linear, visibility token(durations.normal) linear",
  "&[data-shown]": { opacity: 1 },
  "&[data-failed]": { color: "danger.fg" },
} as const;

// The text and everything in it. The editor's own options decide these
// attributes: data-outlined, data-editable, data-fill and data-inset.
const textStyles = {
  ...flowContentStyles,
  flexGrow: 1,
  overflowY: "auto",
  "--editor-block-pad": "token(spacing.4)",
  // Focused only by script, as the place focus rests once editing ends; it
  // is not a control, so it draws no ring.
  "&:focus": { outline: "none" },
  "&[data-outlined]:not([data-editable])": { "--editor-block-pad": "0px" },
  "&[data-fill]": { display: "flex", flexDirection: "column" },
  "& > div": { height: "100%", overflowX: "hidden" },
  "&[data-fill] > div": {
    flexGrow: 1,
    display: "flex",
    flexDirection: "column",
  },
  "&[data-outlined] > div": {
    minHeight: "0",
    display: "flex",
    flexDirection: "column",
  },
  "&[data-outlined][data-editable] > div": {
    minHeight: "var(--editor-min-height)",
  },
  "& .ProseMirror": {
    // At least 16px wherever the editor sits: iOS zooms the page into
    // editable text smaller than that.
    fontSize: "max(token(fontSizes.md), 1em)",
    minHeight: "100%",
    border: "1px solid transparent",
    wordBreak: "break-word",
    maxWidth: "100%",
    flexGrow: 1,
    paddingBlock: "var(--editor-block-pad)",
    paddingRight: { base: "0", md: "4" },
    paddingBottom: { base: "12", md: "var(--editor-block-pad)" },
    _focus: { outline: "none" },
    "& > .is-empty::before": {
      content: "attr(data-placeholder)",
      float: "left",
      color: "fg.subtle",
      pointerEvents: "none",
      height: 0,
    },
    "& > :first-of-type": { marginTop: 0 },
    // A quote's paragraph margin collapses through the quote, so a note
    // opening with one would start with a blank line.
    "& > blockquote:first-child > p:first-child": { marginTop: 0 },
    "& > *": { maxWidth: "65ch" },
    "& > p:last-child": { marginBottom: 0 },
  },
  "&[data-inset] .ProseMirror": { paddingInline: { base: "2", sm: "4" } },
  "&:not([data-outlined]) .ProseMirror": { marginInline: "auto" },
  // Flex items shrink to their content around auto margins.
  "&[data-fill] .ProseMirror": { width: "100%", minHeight: "0" },
  // Only the note's own text: each secret block holds an editor of its own.
  "&[data-scroll-past-end] > div > .ProseMirror": {
    paddingBottom: "var(--scroll-past-end-room)",
  },
  "&[data-fill][data-editable] .ProseMirror": {
    minHeight: "var(--editor-min-height)",
  },
  "& blockquote": {
    marginBlock: "1em",
    borderLeft: "3px solid token(colors.border.default)",
    paddingLeft: "1",
    marginInline: "4",
  },
  "& hr": {
    marginBlock: "0.5em",
    borderWidth: "1px",
    borderStyle: "inset",
    color: "border.default",
    borderColor: "currentColor",
  },
  // Tiptap draws it black, which disappears in dark mode.
  "& .ProseMirror-gapcursor:after": { borderTopColor: "currentColor" },
  "& p": { marginBlockStart: "1em", marginBottom: 0 },
  // Tiptap wraps each list item's text in a paragraph, so the paragraph
  // gap above would open between every bullet. Items sit at list spacing,
  // and a further paragraph in the same item gets half the gap.
  "& li > p:first-child": { marginBlockStart: 0 },
  "& li > p:not(:first-child)": { marginBlockStart: "0.5em" },
  "& .collaboration-cursor__caret": {
    borderLeft: "1px solid #0d0d0d",
    borderRight: "1px solid #0d0d0d",
    marginLeft: "-1px",
    marginRight: "-1px",
    pointerEvents: "none",
    position: "relative",
    wordBreak: "normal",
  },
  // The name above the caret.
  "& .collaboration-cursor__label": {
    borderRadius: "sm",
    borderBottomLeftRadius: 0,
    color: "#000000aa",
    fontSize: "xs",
    left: "-1px",
    lineHeight: "normal",
    paddingInline: "1",
    paddingBlock: "0.5",
    position: "absolute",
    top: "-1.4em",
    userSelect: "none",
    whiteSpace: "nowrap",
  },
} as const;

function flag(value: unknown) {
  return value ? "" : undefined;
}

export function Editor(props: EditorProps) {
  const {
    outlined,
    editable,
    editor,
    toolbarEditor,
    secrets,
    Toolbar,
    saving,
    saveFailed,
    minHeight = 300,
    inset,
    fill,
    label,
    scrollPastEnd,
  } = props;

  const { t } = useTranslation();

  // Saving is automatic, so screen readers hear only about trouble: a failed
  // save, then that it saved once a later save works. A routine save is
  // shown but not announced.
  const [announced, setAnnounced] = useState<"failed" | "saved" | null>(null);
  if (saveFailed && !saving && announced !== "failed") setAnnounced("failed");
  else if (!saveFailed && !saving && announced === "failed")
    setAnnounced("saved");
  const notSavedYet = t("notes.not-saved-yet", "Not saved yet");
  let announcement = "";
  if (announced === "failed") announcement = notSavedYet;
  else if (announced === "saved") announcement = t("notes.saved", "Saved");
  // Drawn only while saving, or while a failed save stands.
  let saveStatus = "";
  if (saving) saveStatus = t("common.saving", "Saving");
  else if (saveFailed) saveStatus = notSavedYet;
  const showSaveStatus = saveStatus !== "";

  const toolbar = editor && (
    <Toolbar editor={toolbarEditor ?? editor} secrets={secrets} />
  );

  // What a phone toolbar covers at the top of what scrolls the text, while
  // the toolbar shows.
  const [clearance, setClearance] = useState(0);
  const pastEnd = !!scrollPastEnd && !!editable;
  // Scrolling the caret into view keeps it below the toolbar, in the note and
  // in a secret block holding the caret. Always set, even at 0: ProseMirror
  // merges new props over old ones, so a prop left out would keep the last
  // clearance.
  useEffect(() => {
    const bottom = clearance > 0 ? PHONE_CARET_ROOM : 0;
    for (const target of [editor, toolbarEditor]) {
      if (!target || target.isDestroyed) continue;
      target.setOptions({
        editorProps: {
          ...target.options.editorProps,
          scrollThreshold: { top: clearance, right: 0, left: 0, bottom },
          scrollMargin: {
            top: clearance + DEFAULT_SCROLL_MARGIN,
            right: DEFAULT_SCROLL_MARGIN,
            left: DEFAULT_SCROLL_MARGIN,
            bottom: bottom + DEFAULT_SCROLL_MARGIN,
          },
        },
      });
    }
  }, [editor, toolbarEditor, clearance]);

  const skipToText = editor && label && editable && (
    <Box css={skipLinkStyles}>
      <Button variant="primary" onClick={() => editor.chain().focus().run()}>
        {t("notes.skip-to-text", "Skip to {{label}}", {
          label: label.toLocaleLowerCase(),
        })}
      </Button>
    </Box>
  );

  return (
    <ToolbarClearanceContext.Provider value={setClearance}>
      {!outlined && skipToText}
      {!outlined && toolbar}

      <Box
        display="flex"
        flexDirection="column"
        css={
          outlined
            ? {
                height: "100%",
                borderRadius: "md",
                border: editable
                  ? "1px solid token(colors.border.default)"
                  : "none",
              }
            : { flexGrow: 1, overflow: "hidden" }
        }
      >
        {outlined && skipToText}
        {outlined && toolbar}
        <Box position="relative">
          {editable && (
            <VisuallyHidden role="status">{announcement}</VisuallyHidden>
          )}
          <Box
            aria-hidden
            data-shown={flag(showSaveStatus)}
            data-failed={flag(!saving && saveFailed)}
            css={savingStyles}
            style={{ visibility: showSaveStatus ? "visible" : "hidden" }}
          >
            {saveStatus}
          </Box>
        </Box>
        <Box
          data-outlined={flag(outlined)}
          data-editable={flag(editable)}
          data-fill={flag(fill)}
          data-inset={flag(inset)}
          data-scroll-past-end={flag(pastEnd)}
          {...{ [EDITOR_TEXT_ATTRIBUTE]: "" }}
          tabIndex={editable ? -1 : undefined}
          css={textStyles}
          style={
            {
              "--editor-min-height": `${minHeight}px`,
              ...(pastEnd && {
                "--scroll-past-end-room": `calc(var(--text-editing-height, 100dvh) * ${SCROLL_PAST_END_FRACTION})`,
              }),
            } as CSSProperties
          }
        >
          <EditorContent editor={editor} />
        </Box>
      </Box>
    </ToolbarClearanceContext.Provider>
  );
}
