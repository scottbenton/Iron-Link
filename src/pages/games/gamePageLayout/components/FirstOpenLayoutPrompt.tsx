import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { GameLayoutDialog } from "ui/layout";

import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

import { useGameLogColumnSetting } from "../hooks/useGameLogColumnSetting";

/**
 * Offers the Game Layout dialog the first time a game's columns open on
 * this device, since few players would find the setting in App Settings.
 * It counts as shown once it opens, whether the player picks a layout or
 * just closes it. Render it only where the page has its columns (600px and
 * wider, once the game has loaded): phones have one layout.
 */
export function FirstOpenLayoutPrompt() {
  const { t } = useTranslation();
  const arrangement = useGamePageLayoutStore((state) => state.arrangement);
  const setArrangement = useGamePageLayoutStore(
    (state) => state.setArrangement,
  );
  const setLayoutPromptShown = useGamePageLayoutStore(
    (state) => state.setLayoutPromptShown,
  );
  const gameLog = useGameLogColumnSetting();
  // Read once: marking it shown below must not close the open dialog.
  const [open, setOpen] = useState(
    () => !useGamePageLayoutStore.getState().layoutPromptShown,
  );

  useEffect(() => {
    if (open) setLayoutPromptShown();
  }, [open, setLayoutPromptShown]);

  return (
    <GameLayoutDialog
      open={open}
      onClose={() => setOpen(false)}
      value={arrangement}
      onValueChange={setArrangement}
      intro={t(
        "game.layout-prompt.intro",
        "Choose how games open on this device. You can change it later from Game Layout in App Settings.",
      )}
      gameLog={gameLog}
    />
  );
}
