import { PluginKey } from "@tiptap/pm/state";
import { Extension } from "@tiptap/react";
import { Suggestion } from "@tiptap/suggestion";

import { createSuggestionPopup } from "../suggestionMenu";
import SlashMenu from "./SlashMenu";
import {
  type SlashOption,
  type SlashSection,
  getSlashSections,
} from "./getSlashSections";
import { makeRoomForRollCard } from "./makeRoomForRollCard";
import type { NoteRolls } from "./noteRolls";
import { findSlashQuery } from "./slashQuery";
import { createSlashSessionPlugin, slashSessionKey } from "./slashSession";

export interface SlashCommandOptions {
  /** Read when it is needed, so new rules or characters need no new editor. */
  getRolls: () => NoteRolls | null;
  /** The text is a Guide's secret, so its rolls are hidden from players. */
  secret: boolean;
}

const slashCommandKey = new PluginKey<{ active: boolean }>("slashCommand");

/**
 * Typing "/" finds a move or an oracle, rolls it and puts its card in the
 * note. The command is ordinary text until it is picked.
 */
export const SlashCommandExtension = Extension.create<SlashCommandOptions>({
  name: "slashCommand",

  // Ahead of secret blocks, whose arrow keys move the caret between them.
  priority: 1200,

  addOptions() {
    return { getRolls: () => null, secret: false };
  },

  addProseMirrorPlugins() {
    const { editor } = this;
    const { getRolls, secret } = this.options;
    let sections: SlashSection[] = [];
    // The move picked from the list, which its name alone may not tell.
    let pickedMoveId: string | undefined;

    const isMenuOpen = () => !!slashCommandKey.getState(editor.state)?.active;

    const pick = (option: SlashOption) => {
      const match = findSlashQuery(editor.state.selection.$from);
      const rolls = getRolls();
      if (!match || !rolls) return;
      if (option.kind === "move") {
        pickedMoveId = option.entry.id;
        const { from, to } = match.range;
        editor.view.dispatch(
          editor.state.tr.insertText(`/${option.entry.name} `, from, to),
        );
        return;
      }

      // The roll starts first, since one that can't be made leaves its text.
      const handlers = {
        hidden: secret,
        onSaved: (logId: string) => placeCard(logId),
      };
      if (option.kind === "choice") {
        rolls.rollMove(option.move.id, option.choice, handlers);
      } else if (!rolls.rollOracle(option.entry.id, handlers)) {
        return;
      }
      const placeCard = makeRoomForRollCard(editor, match.range);
    };

    return [
      createSlashSessionPlugin(isMenuOpen),
      Suggestion<SlashSection, SlashOption>({
        editor,
        pluginKey: slashCommandKey,
        char: "/",
        // Drawn as code while the menu is open; the note keeps plain text.
        decorationTag: "code",
        decorationClass: "slash-command",
        findSuggestionMatch: ({ $position }) => findSlashQuery($position),
        // With nothing to list, the text is just text and its keys are the
        // editor's.
        allow: ({ state }) => {
          const rolls = getRolls();
          const match = findSlashQuery(state.selection.$from);
          if (!rolls || !match || !slashSessionKey.getState(state)) {
            return false;
          }
          sections = getSlashSections(match.query, rolls, pickedMoveId);
          return sections.length > 0;
        },
        items: () => sections,
        command: ({ props }) => pick(props),
        render: createSuggestionPopup(SlashMenu),
      }),
    ];
  },
});
