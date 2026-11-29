import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { CheckIcon } from "ui/icons";

export interface DoneEditingButtonProps {
  /** Ends editing: the editor lets go of focus and the bar hides. */
  onDone: () => void;
}

/**
 * Ends editing on a phone: the keyboard goes away and the keyboard bar that
 * holds this button hides with it.
 */
export function DoneEditingButton(props: DoneEditingButtonProps) {
  const { onDone } = props;
  const { t } = useTranslation();

  return (
    <Button
      variant="primary"
      size="sm"
      startIcon={<CheckIcon />}
      onClick={onDone}
    >
      {t("note.editor-toolbar.done", "Done")}
    </Button>
  );
}
