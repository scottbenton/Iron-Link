import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { ArrowDownIcon } from "ui/icons";

export interface BackToNotesButtonProps {
  /** Scrolls to the line being written. */
  onBack: () => void;
}

/** The way back for someone who scrolled away from the Notes they edit. */
export function BackToNotesButton(props: BackToNotesButtonProps) {
  const { onBack } = props;
  const { t } = useTranslation();

  return (
    <Button size="sm" startIcon={<ArrowDownIcon />} onClick={onBack}>
      {t("note.editor-toolbar.back-to-notes", "Back to Notes")}
    </Button>
  );
}
