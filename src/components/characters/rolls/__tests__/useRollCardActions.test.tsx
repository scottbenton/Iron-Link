/**
 * The actions a saved roll's card offers, the same in the game log and on
 * the recent roll cards: Copy first, Send to Note beside it when the open
 * note can take the roll, showing a check for a moment once it sends, then
 * Burn Momentum, Reroll and Delete where they apply, and nothing for a roll
 * not saved to a game's log.
 */
import { act, renderHook } from "@testing-library/react";
import { PropsWithChildren } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useAuthStore } from "stores/auth.store";
import { GamePermission, useGameStore } from "stores/game.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";

import { TestWrapper } from "tests/TestWrapper";

import { CharacterEditPermissions } from "repositories/character.repository";
import { RollResult, RollType } from "repositories/shared.types";

import { ICharacter } from "services/character.service";
import { IStatRoll, LogType } from "services/gameLog.service";

import { RollRerollContext } from "../rollRerollContext";
import { useRollCardActions } from "../useRollCardActions";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

const route = vi.hoisted(() => ({
  gameId: "game" as string | undefined,
  characterId: undefined as string | undefined,
}));
vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameId: () => route.gameId,
  useGameIdOptional: () => route.gameId,
}));
vi.mock("pages/games/characterSheet/hooks/useCharacterId", () => ({
  useCharacterIdOptional: () => route.characterId,
  useCharacterId: () => route.characterId,
}));
// Which note the open note is, and adding to it, are useSendToNote's own.
const openNote = vi.hoisted(() => ({
  canSend: false,
  send: vi.fn(),
}));
vi.mock(
  "pages/games/characterSheet/components/NotesSection/hooks/useSendToNote",
  () => ({
    useSendToNote: () => ({
      canSend: () => openNote.canSend,
      send: openNote.send,
    }),
  }),
);

function statRoll(changes: Partial<IStatRoll> = {}): IStatRoll {
  return {
    id: "roll",
    logType: LogType.ROLL,
    timestamp: new Date(0),
    gameId: "game",
    characterId: null,
    uid: "me",
    guidesOnly: false,
    type: RollType.Stat,
    rollLabel: "Edge",
    statKey: "edge",
    action: 1,
    actionTotal: 3,
    challenge1: 4,
    challenge2: 7,
    modifier: 2,
    adds: 0,
    matchedNegativeMomentum: false,
    momentumBurned: null,
    result: RollResult.Miss,
    ...changes,
  };
}

function renderActions(withReroll = true) {
  const openReroll = vi.fn();
  function Wrapper(props: PropsWithChildren) {
    return (
      <TestWrapper>
        <RollRerollContext.Provider value={withReroll ? openReroll : null}>
          {props.children}
        </RollRerollContext.Provider>
      </TestWrapper>
    );
  }
  return renderHook(() => useRollCardActions(), { wrapper: Wrapper });
}

beforeEach(() => {
  route.gameId = "game";
  route.characterId = undefined;
  openNote.canSend = false;
  openNote.send.mockReset();
  useAuthStore.setState({ uid: "me" });
  useGameStore.setState({ gamePermissions: GamePermission.Player });
  useGameCharactersStore.setState({ characters: {} });
});

describe("useRollCardActions", () => {
  it("offers nothing for a roll with no log id, or off a game", () => {
    const { result } = renderActions();
    expect(result.current(undefined, statRoll())).toEqual([]);

    route.gameId = undefined;
    const offGame = renderActions();
    expect(offGame.result.current("roll", statRoll())).toEqual([]);
  });

  it("offers only Copy on someone else's roll to a player", () => {
    const { result } = renderActions();
    const actions = result.current("roll", statRoll({ uid: "other" }));
    expect(actions.map((action) => action.id)).toEqual(["copy"]);
    expect(actions[0]).toMatchObject({ label: "Copy" });
    expect(actions[0].inMenu).toBeFalsy();
  });

  it("puts Reroll in the menu for the roller, when a reroll dialog is there", () => {
    const { result } = renderActions();
    const actions = result.current("roll", statRoll());
    expect(actions.map((action) => [action.id, !!action.inMenu])).toEqual([
      ["copy", false],
      ["reroll", true],
    ]);

    const noDialog = renderActions(false);
    expect(
      noDialog.result.current("roll", statRoll()).map((action) => action.id),
    ).toEqual(["copy"]);
  });

  it("gives a Guide Delete in the menu, marked as dangerous", () => {
    useGameStore.setState({ gamePermissions: GamePermission.Guide });
    const { result } = renderActions();
    const actions = result.current("roll", statRoll({ uid: "other" }));
    expect(actions.map((action) => action.id)).toEqual(["copy", "delete"]);
    expect(actions[1]).toMatchObject({ inMenu: true, tone: "danger" });
  });

  it("puts Burn Momentum after Copy on the open sheet's character, when it helps", () => {
    route.characterId = "kai";
    useGameStore.setState({ gamePermissions: GamePermission.Guide });
    useGameCharactersStore.setState({
      characters: {
        kai: {
          id: "kai",
          uid: "me",
          momentum: 5,
          debilities: {},
          editPermissions: CharacterEditPermissions.OnlyOwner,
        } as unknown as ICharacter,
      },
    });
    const { result } = renderActions();
    const actions = result.current("roll", statRoll({ characterId: "kai" }));
    expect(actions.map((action) => [action.id, !!action.inMenu])).toEqual([
      ["copy", false],
      ["burn-momentum", false],
      ["reroll", true],
      ["delete", true],
    ]);
  });

  it("puts Send to Note in the row right after Copy when the open note can take the roll", () => {
    openNote.canSend = true;
    const { result } = renderActions();
    const actions = result.current("roll", statRoll());
    expect(actions.map((action) => [action.id, !!action.inMenu])).toEqual([
      ["copy", false],
      ["send-to-note", false],
      ["reroll", true],
    ]);
    expect(actions[1]).toMatchObject({ label: "Send to Note" });
  });

  it("sends the roll by its log id, whether it is Guide-only, and its name", () => {
    openNote.canSend = true;
    const { result } = renderActions();
    const actions = result.current("log-1", statRoll({ guidesOnly: true }));
    actions.find((action) => action.id === "send-to-note")?.onClick();

    expect(openNote.send).toHaveBeenCalledWith({
      id: "log-1",
      guidesOnly: true,
      name: "Edge",
    });
  });

  describe("once a roll is sent", () => {
    beforeEach(() => {
      vi.useFakeTimers();
      openNote.canSend = true;
    });
    afterEach(() => {
      vi.useRealTimers();
    });

    // The Send to Note action on a roll's card, as the hook gives it now.
    const sendAction = (
      result: { current: ReturnType<typeof useRollCardActions> },
      rollId: string,
    ) =>
      result
        .current(rollId, statRoll())
        .find((action) => action.id === "send-to-note");

    it("shows Sent to Note on that roll's button for two seconds, then Send to Note again", () => {
      openNote.send.mockReturnValue(true);
      const { result } = renderActions();
      act(() => sendAction(result, "log-1")?.onClick());

      expect(sendAction(result, "log-1")?.label).toBe("Sent to Note");
      expect(sendAction(result, "log-2")?.label).toBe("Send to Note");

      act(() => vi.advanceTimersByTime(1999));
      expect(sendAction(result, "log-1")?.label).toBe("Sent to Note");
      act(() => vi.advanceTimersByTime(1));
      expect(sendAction(result, "log-1")?.label).toBe("Send to Note");
    });

    it("keeps Send to Note when nothing went in", () => {
      openNote.send.mockReturnValue(false);
      const { result } = renderActions();
      act(() => sendAction(result, "log-1")?.onClick());

      expect(sendAction(result, "log-1")?.label).toBe("Send to Note");
    });

    it("starts the two seconds again when the same roll goes in again", () => {
      openNote.send.mockReturnValue(true);
      const { result } = renderActions();
      act(() => sendAction(result, "log-1")?.onClick());
      act(() => vi.advanceTimersByTime(1500));
      act(() => sendAction(result, "log-1")?.onClick());

      act(() => vi.advanceTimersByTime(1999));
      expect(sendAction(result, "log-1")?.label).toBe("Sent to Note");
      act(() => vi.advanceTimersByTime(1));
      expect(sendAction(result, "log-1")?.label).toBe("Send to Note");
    });

    it("leaves no timer running once the cards go", () => {
      openNote.send.mockReturnValue(true);
      const { result, unmount } = renderActions();
      act(() => sendAction(result, "log-1")?.onClick());
      act(() => sendAction(result, "log-2")?.onClick());
      expect(vi.getTimerCount()).toBe(2);

      unmount();
      expect(vi.getTimerCount()).toBe(0);
    });
  });
});
