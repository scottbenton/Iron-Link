/**
 * The actions a saved roll's card offers, the same in the game log and on
 * the recent roll cards: Copy first, Send to Note beside it when the open
 * note can take the roll, then Burn Momentum, Reroll and Delete where they
 * apply, and nothing for a roll not saved to a game's log.
 */
import { renderHook } from "@testing-library/react";
import { PropsWithChildren } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useAppState } from "stores/appState.store";
import { useAuthStore } from "stores/auth.store";
import { useDataswornTreeStore } from "stores/dataswornTree.store";
import { GamePermission, useGameStore } from "stores/game.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";

import { TestWrapper } from "tests/TestWrapper";
import { RULESETS } from "tests/datasworn/rulesets";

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
const copyRollToClipboard = vi.hoisted(() => vi.fn());
vi.mock("../copyRollToClipboard", () => ({ copyRollToClipboard }));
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
  copyRollToClipboard.mockReset();
  useAppState.setState({ announcement: null });
  useAuthStore.setState({ uid: "me" });
  useGameStore.setState({ gamePermissions: GamePermission.Player });
  useGameCharactersStore.setState({ characters: {} });
  useDataswornTreeStore.setState({
    momentumRule: RULESETS.starforged[0].rules!.momentum!,
  });
});

/** The open sheet's character, with momentum worth burning. */
function openSheet() {
  route.characterId = "kai";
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
}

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
    openSheet();
    useGameStore.setState({ gamePermissions: GamePermission.Guide });
    const { result } = renderActions();
    const actions = result.current("roll", statRoll({ characterId: "kai" }));
    expect(actions.map((action) => [action.id, !!action.inMenu])).toEqual([
      ["copy", false],
      ["burn-momentum", false],
      ["reroll", true],
      ["delete", true],
    ]);
  });

  it.each([
    ["starforged", "Burn Momentum"],
    ["elegy", "Burn Focus"],
  ] as const)("names burning momentum as %s does", (ruleset, label) => {
    openSheet();
    useDataswornTreeStore.setState({
      momentumRule: RULESETS[ruleset][0].rules!.momentum!,
    });
    const { result } = renderActions();
    const actions = result.current("roll", statRoll({ characterId: "kai" }));
    expect(actions[1]).toMatchObject({ id: "burn-momentum", label });
  });

  it("has nothing to burn in rules without momentum", () => {
    openSheet();
    useDataswornTreeStore.setState({ momentumRule: null });
    const { result } = renderActions();
    const actions = result.current("roll", statRoll({ characterId: "kai" }));
    expect(actions.map((action) => action.id)).toEqual(["copy", "reroll"]);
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

  it("tells the Copy button and a screen reader that the roll was copied", async () => {
    copyRollToClipboard.mockResolvedValue("copied");
    const { result } = renderActions();
    const copy = result.current("log-1", statRoll())[0];

    expect(copy.doneLabel).toBe("Copied");
    expect(await copy.onClick()).toBe(true);
    expect(useAppState.getState().announcement).toBe(
      "Copied roll to clipboard",
    );
  });

  it.each([
    ["the roll type can't be copied", () => Promise.resolve("unsupported")],
    ["the browser refuses", () => Promise.reject(new Error("denied"))],
  ])("tells the Copy button nothing was copied when %s", async (_, outcome) => {
    copyRollToClipboard.mockImplementation(outcome);
    const { result } = renderActions();
    const copy = result.current("log-1", statRoll())[0];

    expect(await copy.onClick()).toBe(false);
  });

  it.each([true, false])(
    "tells the Send to Note button whether the roll went in (%s)",
    (wentIn) => {
      openNote.canSend = true;
      openNote.send.mockReturnValue(wentIn);
      const { result } = renderActions();
      const action = result
        .current("log-1", statRoll())
        .find((action) => action.id === "send-to-note");

      expect(action?.doneLabel).toBe("Sent");
      expect(action?.onClick()).toBe(wentIn);
    },
  );
});
