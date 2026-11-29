import type { Editor } from "@tiptap/react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { CheckIcon } from "ui/icons";

export interface DoneEditingButtonProps {
  editor: Editor;
}

/**
 * Ends editing on a phone: the editor lets go of focus, so the keyboard
 * goes away and the keyboard bar that holds this button hides with it.
 */
export function DoneEditingButton(props: DoneEditingButtonProps) {
  const { editor } = props;
  const { t } = useTranslation();

  return (
    <Button
      variant="primary"
      size="sm"
      startIcon={<CheckIcon />}
      onClick={() => editor.commands.blur()}
    >
      {t("note.editor-toolbar.done-editing", "Done editing")}
    </Button>
  );
}
