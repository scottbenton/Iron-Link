import { Copy } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";

import { useAnnounce } from "ui/components/Announcer";
import {
  FeedbackButton,
  FeedbackButtonProps,
} from "ui/components/FeedbackButton";

export interface CopyButtonProps
  extends Omit<
    FeedbackButtonProps,
    "label" | "doneLabel" | "icon" | "onAction" | "getName"
  > {
  /** The text to copy, or a function that returns it when pressed. */
  text: string | (() => string);
  /** The button's name, and its visible label unless `iconOnly`. */
  label?: string;
  /** Announced, and shown in place of the label, once copied. */
  copiedLabel?: string;
  /** Announced when the clipboard refuses. */
  failedLabel?: string;
  onCopied?: () => void;
}

/**
 * Copies text to the clipboard. The copy icon turns into a check for a moment
 * (`FeedbackButton`) and "Copied" is announced.
 */
export function CopyButton(props: CopyButtonProps) {
  const { t } = useTranslation();
  const {
    text,
    label = t("ui.copy-button.copy", "Copy"),
    copiedLabel = t("ui.copy-button.copied", "Copied"),
    failedLabel = t("ui.copy-button.failed", "Could not copy"),
    onCopied,
    ...rest
  } = props;

  const announce = useAnnounce();

  const copy = () => {
    const value = typeof text === "function" ? text() : text;
    return navigator.clipboard.writeText(value).then(
      () => {
        announce(copiedLabel);
        onCopied?.();
        return true;
      },
      () => {
        announce(failedLabel);
        return false;
      },
    );
  };

  return (
    <FeedbackButton
      label={label}
      doneLabel={copiedLabel}
      icon={<Copy />}
      onAction={copy}
      {...rest}
    />
  );
}
