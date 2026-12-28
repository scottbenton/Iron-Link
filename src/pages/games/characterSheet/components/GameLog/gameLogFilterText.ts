import type { TFunction } from "i18next";

import {
  GameLogFilterOption,
  GameLogStrings,
  getDefaultGameLogStrings,
} from "ui/game/GameLog";

import type { GameLogFilter } from "services/gameLog.service";

/** The names of the filters a game offers, in the order given. */
export function getGameLogFilters(
  t: TFunction,
  choices: GameLogFilter[],
): GameLogFilterOption<GameLogFilter>[] {
  const labels: Record<GameLogFilter, string> = {
    all: t("game.log.filter-all", "All"),
    chat: t("game.log.filter-chat", "Chat"),
    mine: t("game.log.filter-mine", "Mine"),
  };
  return choices.map((value) => ({ value, label: labels[value] }));
}

/** What an empty log says under each filter. All says the library's words. */
export function getGameLogFilterEmptyStrings(
  t: TFunction,
  filter: GameLogFilter,
): Pick<GameLogStrings, "emptyTitle" | "emptyText"> {
  if (filter === "chat") {
    return {
      emptyTitle: t("game.log.chat-empty-title", "No messages yet"),
      emptyText: t(
        "game.log.chat-empty-text",
        "Messages from everyone in this game show up here.",
      ),
    };
  }
  if (filter === "mine") {
    return {
      emptyTitle: t("game.log.mine-empty-title", "Nothing from you yet"),
      emptyText: t(
        "game.log.mine-empty-text",
        "Your rolls and messages show up here.",
      ),
    };
  }
  const { emptyTitle, emptyText } = getDefaultGameLogStrings(t);
  return { emptyTitle, emptyText };
}

/** Read once a switch's entries have loaded: "Showing 4 messages". */
export function getGameLogFilterAnnouncement(
  t: TFunction,
  filter: GameLogFilter,
  count: number,
): string {
  if (count === 0) return getGameLogFilterEmptyStrings(t, filter).emptyTitle;
  if (filter === "chat") {
    return t("game.log.showing-messages", "Showing {{count}} messages", {
      count,
      defaultValue_one: "Showing {{count}} message",
    });
  }
  if (filter === "mine") {
    return t("game.log.showing-mine", "Showing {{count}} entries from you", {
      count,
      defaultValue_one: "Showing {{count}} entry from you",
    });
  }
  return t("game.log.showing-all", "Showing {{count}} entries", {
    count,
    defaultValue_one: "Showing {{count}} entry",
  });
}
