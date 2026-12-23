import type { Editor } from "@tiptap/react";
import { useTranslation } from "react-i18next";

import {
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
} from "ui/components/Toolbar";
import { ListBulletsIcon, TextBIcon, TextItalicIcon } from "ui/icons";

import type { SecretsToolbarState } from "../richTextToolbar";
import { InsertControls } from "./InsertControls";
import { MoreFormattingMenu } from "./MoreFormattingMenu";
import { useEditorShortcutHints } from "./useEditorShortcutHints";

export interface MobileEditorControlsProps {
  editor: Editor;
  /** Stores an image where the note's owner keeps them; see UploadImageButton. */
  upload: (file: File) => Promise<string>;
  secrets?: SecretsToolbarState;
}

/**
 * The phone keyboard bar's controls, one row: Bold, Italic, then bullets,
 * an image and, for Guides, secrets, with the rest of the formatting in a
 * menu at the end.
 */
export function MobileEditorControls(props: MobileEditorControlsProps) {
  const { editor, upload, secrets } = props;
  const { t } = useTranslation();
  const hint = useEditorShortcutHints();

  // Formatting acts on the caret, so a note being read offers only what
  // secrets allow.
  if (!editor.isEditable) {
    return <InsertControls editor={editor} upload={upload} secrets={secrets} />;
  }
  // The bar re-renders on every transaction, so these follow the caret.
  return (
    <>
      <ToolbarGroup
        aria-label={t("note.editor-toolbar.text-style", "Text style")}
      >
        <ToolbarButton
          label={t("note.editor-toolbar.bold", "Bold")}
          icon={<TextBIcon />}
          pressed={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
          {...hint("bold")}
        />
        <ToolbarButton
          label={t("note.editor-toolbar.italic", "Italic")}
          icon={<TextItalicIcon />}
          pressed={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          {...hint("italic")}
        />
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarButton
        label={t("note.editor-toolbar.bulleted-list", "Bulleted List")}
        icon={<ListBulletsIcon />}
        pressed={editor.isActive("bulletList")}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        {...hint("bullet-list")}
      />
      <InsertControls editor={editor} upload={upload} secrets={secrets} />
      <MoreFormattingMenu editor={editor} />
    </>
  );
}
