import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";

import type { ToolbarButtonProps } from "ui/components/Toolbar";

import { useIsTouchDevice } from "hooks/useIsTouchDevice";

import { useAccessibilityState } from "stores/accessibility.store";

import {
  EDITOR_SHORTCUTS,
  type EditorShortcut,
  describeShortcut,
  isApplePlatform,
  isTakenByGameKeybind,
} from "./editorShortcuts";

type ShortcutProps = Pick<ToolbarButtonProps, "shortcut" | "keyShortcuts">;

/**
 * Returns the shortcut props for an editor toolbar button. Screen readers
 * get the keys wherever they work; the tooltip shows them only where the
 * main pointer isn't a finger, since a touch device rarely has a keyboard.
 * A binding one of the reader's game shortcuts also takes gets neither.
 */
export function useEditorShortcutHints(): (
  shortcut: EditorShortcut,
) => ShortcutProps {
  const { t } = useTranslation();
  const touch = useIsTouchDevice();
  const modifierKey = useAccessibilityState((state) => state.modifierKey);
  const keybinds = useAccessibilityState((state) => state.keybinds);
  const apple = isApplePlatform();

  const keyNames = useMemo(
    () => ({
      ctrl: t("note.editor-toolbar.keys.ctrl", "Ctrl"),
      shift: t("note.editor-toolbar.keys.shift", "Shift"),
      tab: t("note.editor-toolbar.keys.tab", "Tab"),
    }),
    [t],
  );

  return useCallback(
    (shortcut) => {
      const binding = EDITOR_SHORTCUTS[shortcut];
      if (isTakenByGameKeybind(binding, { apple, modifierKey, keybinds })) {
        return {};
      }
      const { label, aria } = describeShortcut(binding, { apple, keyNames });
      return { shortcut: touch ? undefined : label, keyShortcuts: aria };
    },
    [apple, keyNames, keybinds, modifierKey, touch],
  );
}
