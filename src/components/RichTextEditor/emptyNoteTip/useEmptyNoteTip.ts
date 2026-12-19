import type { Editor } from "@tiptap/react";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { useIsTouchDevice } from "hooks/useIsTouchDevice";

import type { EmptyNoteTipStorage } from "./EmptyNoteTipExtension";
import { getEmptyNoteTips, pickEmptyNoteTip } from "./emptyNoteTips";

/**
 * Gives `editor` the tip its note shows while empty. A touch device rarely
 * has a keyboard, so it gets no tips that name a key.
 */
export function useEmptyNoteTip(
  editor: Editor | null,
  options: { noteId: string; rolls: boolean; secrets: boolean },
) {
  const { noteId, rolls, secrets } = options;
  const { t } = useTranslation();
  const touch = useIsTouchDevice();

  const tip = useMemo(
    () =>
      pickEmptyNoteTip(
        noteId,
        getEmptyNoteTips(t, { keyboard: !touch, rolls, secrets }),
      ),
    [noteId, t, touch, rolls, secrets],
  );

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const storage = editor.storage.emptyNoteTip as
      | EmptyNoteTipStorage
      | undefined;
    if (!storage || storage.tip === tip) return;
    storage.tip = tip;
    // Redraws the placeholder; the document is untouched.
    editor.view.dispatch(editor.state.tr.setMeta("addToHistory", false));
  }, [editor, tip]);
}
