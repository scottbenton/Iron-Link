import type { Editor } from "@tiptap/react";
import { useTranslation } from "react-i18next";

import { ToolbarButton } from "ui/components/Toolbar";
import { AtIcon } from "ui/icons";

import { canStartMention, startMention } from "./startMention";
import { useEditorShortcutHints } from "./useEditorShortcutHints";

export interface MentionButtonProps {
  editor: Editor;
}

/**
 * Starts a mention of a note or world entry at the caret, for anyone who
 * doesn't know typing @ does. Absent from an editor without mentions.
 */
export function MentionButton(props: MentionButtonProps) {
  const { editor } = props;
  const { t } = useTranslation();
  const hint = useEditorShortcutHints();

  if (!editor.schema.nodes.mention) return null;
  return (
    <ToolbarButton
      label={t("note.editor-toolbar.mention", "Mention")}
      icon={<AtIcon />}
      disabled={!canStartMention(editor)}
      onClick={() => startMention(editor)}
      {...hint("mention")}
    />
  );
}
