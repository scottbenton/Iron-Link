import type { TFunction } from "i18next";

export interface EmptyNoteTipOptions {
  /** The reader has a keyboard, so a tip may name a key. */
  keyboard: boolean;
  /** Rolls copied from a game log can be pasted into this note. */
  rolls: boolean;
  /** The reader can make secrets in this note. */
  secrets: boolean;
  /** Typing "/" in this note rolls moves and oracles. */
  slashCommands: boolean;
}

/** The tips an empty note can show this reader. */
export function getEmptyNoteTips(
  t: TFunction,
  options: EmptyNoteTipOptions,
): string[] {
  const tips = [
    t(
      "notes.empty-tips.markdown",
      "Markdown works here, like - for a list or # for a heading.",
    ),
    t("notes.empty-tips.mention", "Type @ to link a note or world entry."),
    t(
      "notes.empty-tips.image",
      "Use the image button in the toolbar to add a picture.",
    ),
  ];
  if (options.keyboard) {
    tips.push(
      t(
        "notes.empty-tips.indent",
        "Press {{tab}} in a list to indent an item.",
        {
          tab: t("note.editor-toolbar.keys.tab", "Tab"),
        },
      ),
    );
  }
  if (options.slashCommands) {
    tips.push(
      t("notes.empty-tips.slash", "Type / to roll a move or an oracle."),
    );
  }
  if (options.rolls) {
    tips.push(
      t(
        "notes.empty-tips.rolls",
        "Copy a roll from the game log and paste it here.",
      ),
    );
  }
  if (options.secrets) {
    tips.push(
      t(
        "notes.empty-tips.secrets",
        "Select text and choose {{makeSecret}} to hide it from players.",
        { makeSecret: t("notes.secrets.make", "Make secret") },
      ),
    );
  }
  return tips;
}

/** One of `tips`, always the same one for the same note. */
export function pickEmptyNoteTip(noteId: string, tips: string[]): string {
  if (tips.length === 0) return "";
  let hash = 0;
  for (let i = 0; i < noteId.length; i++) {
    hash = (hash * 31 + noteId.charCodeAt(i)) | 0;
  }
  return tips[Math.abs(hash) % tips.length];
}
