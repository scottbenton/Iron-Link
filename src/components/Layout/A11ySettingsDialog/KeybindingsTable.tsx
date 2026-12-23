import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "ui/components/Table";
import { VisuallyHidden } from "ui/components/VisuallyHidden";

import { ModifierKeys } from "stores/accessibility.store";

import { formatShortcutCode } from "lib/shortcutKeys.lib";

import { getKeybindActions } from "./keybindActions";

export interface KeybindingsTableProps {
  modifierKey: ModifierKeys | undefined;
  /** Each action's key, as a `KeyboardEvent.code`. */
  keybinds: Record<string, string | undefined>;
  listeningFor: string | undefined;
  onListen: (actionKey: string) => void;
  labelId: string;
}

/** Each focus shortcut, its key and a button that listens for a new one. */
export function KeybindingsTable(props: KeybindingsTableProps) {
  const { modifierKey, keybinds, listeningFor, onListen, labelId } = props;
  const { t } = useTranslation();

  const none = t("a11y.no-key", "None");

  return (
    <Table aria-labelledby={labelId}>
      <TableHead>
        <TableRow>
          <TableHeaderCell>{t("a11y.action", "Action")}</TableHeaderCell>
          <TableHeaderCell>{t("a11y.key", "Key")}</TableHeaderCell>
          <TableHeaderCell>
            <VisuallyHidden>{t("a11y.change-key", "Change")}</VisuallyHidden>
          </TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {getKeybindActions(t).map((action) => {
          const code = keybinds[action.key];
          const key = code ? formatShortcutCode(code) : none;
          const listening = action.key === listeningFor;
          return (
            <TableRow key={action.key}>
              <TableCell>{action.label}</TableCell>
              <TableCell>
                {modifierKey ? `${modifierKey} + ${key}` : key}
              </TableCell>
              <TableCell>
                <Button
                  variant="text"
                  size="sm"
                  aria-label={
                    listening
                      ? t(
                          "a11y.listening-for-key",
                          "Listening for {{action}} key",
                          { action: action.label },
                        )
                      : t("a11y.set-key-for", "Set key for {{action}}", {
                          action: action.label,
                        })
                  }
                  onClick={() => onListen(action.key)}
                >
                  {listening
                    ? t("a11y.current-key-setting", "Listening")
                    : t("a11y.set-key", "Set")}
                </Button>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
