/**
 * The game's log: its rolls and messages, a composer for players but not
 * viewers, its empty and error states, and marking the log seen while it
 * is open.
 */
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SEARCH_RESULTS_ANNOUNCE_DELAY_MS } from "hooks/useAnnounceSearchResults";

import { useAppState } from "stores/appState.store";
import { useAuthStore } from "stores/auth.store";
import { GamePermission, useGameStore } from "stores/game.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";
import { useGameLogStore } from "stores/gameLog.store";

import { TestWrapper } from "tests/TestWrapper";

import { GameType } from "repositories/game.repository";
import { RollResult, RollType } from "repositories/shared.types";

import { ICharacter } from "services/character.service";
import { IGame } from "services/game.service";
import { IGameLog, LogType } from "services/gameLog.service";

import { GameLog } from "../GameLog";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("stores/users.store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useUserNames: (uids: string[]) =>
    Object.fromEntries(
      uids.map((uid) => [uid, uid === "me" ? "Scott" : "Robin"]),
    ),
}));
vi.mock("repositories/character.repository", async (importOriginal) => {
  const original =
    await importOriginal<typeof import("repositories/character.repository")>();
  class CharacterRepository extends original.CharacterRepository {
    static getCharacterImageLink(characterId: string, filename: string) {
      return `https://portraits.test/${characterId}/${filename}`;
    }
  }
  return { ...original, CharacterRepository };
});
vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameId: () => "game",
  useGameIdOptional: () => "game",
}));
vi.mock("pages/games/characterSheet/hooks/useCharacterId", () => ({
  useCharacterIdOptional: () => undefined,
  useCharacterId: () => undefined,
}));

const createLog = vi.fn((id: string) => Promise.resolve(id));
const updateLastSeenLogDate = vi.fn(() => Promise.resolve());
const loadMoreLogsIfPresent = vi.fn();

const message: IGameLog = {
  id: "message",
  logType: LogType.MESSAGE,
  uid: "other",
  characterId: null,
  gameId: "game",
  guidesOnly: false,
  timestamp: new Date(2026, 10, 20, 20, 42),
  contents: "<p>Watch the door</p>",
};

const roll: IGameLog = {
  id: "roll",
  logType: LogType.ROLL,
  type: RollType.Stat,
  rollLabel: "Edge",
  uid: "me",
  characterId: null,
  gameId: "game",
  guidesOnly: false,
  timestamp: new Date(2026, 10, 20, 20, 45),
  statKey: "edge",
  action: 3,
  actionTotal: 5,
  challenge1: 4,
  challenge2: 7,
  modifier: 2,
  adds: 0,
  matchedNegativeMomentum: false,
  momentumBurned: null,
  result: RollResult.WeakHit,
} as IGameLog;

function seed(changes: Partial<ReturnType<typeof useGameLogStore.getState>>) {
  useGameLogStore.setState({
    logs: {},
    loading: false,
    error: undefined,
    hasHitEndOfList: true,
    createLog,
    updateLastSeenLogDate,
    loadMoreLogsIfPresent,
    filters: {},
    filterSwitch: null,
    ...changes,
  });
}

function renderLog(open = true) {
  return render(<GameLog open={open} />, { wrapper: TestWrapper });
}

beforeEach(() => {
  vi.clearAllMocks();
  useAuthStore.setState({ uid: "me" });
  useGameStore.setState({ gamePermissions: GamePermission.Player, game: null });
  useGameCharactersStore.setState({ characters: {} });
  seed({});
});

describe("GameLog", () => {
  it("shows the game's rolls and messages", () => {
    seed({ logs: { message, roll } });
    renderLog();

    expect(screen.getByText("Watch the door")).toBeInTheDocument();
    expect(screen.getAllByText(/edge/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/robin/i).length).toBeGreaterThan(0);
  });

  it("shows the portrait of the character who rolled", () => {
    useGameCharactersStore.setState({
      characters: {
        kai: {
          name: "Kai",
          uid: "me",
          profileImage: {
            filename: "kai.png",
            position: { x: 0, y: 0 },
            scale: 1,
          },
        } as ICharacter,
      },
    });
    seed({ logs: { roll: { ...roll, characterId: "kai" } } });
    const { container } = renderLog();

    expect(
      container.querySelector('img[src="https://portraits.test/kai/kai.png"]'),
    ).toBeInTheDocument();
  });

  it("gives players a composer", async () => {
    renderLog();
    expect(
      await screen.findByLabelText("Message to the game log"),
    ).toBeInTheDocument();
  });

  it("sends a player's message as a paragraph per line", async () => {
    const user = userEvent.setup();
    renderLog();

    const field = screen.getByLabelText("Message to the game log");
    await user.type(field, "Watch <the> door{Shift>}{Enter}{/Shift}now");
    await user.click(screen.getByRole("button", { name: "Send message" }));

    expect(createLog).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        logType: LogType.MESSAGE,
        uid: "me",
        gameId: "game",
        contents: "<p>Watch &lt;the&gt; door</p><p>now</p>",
      }),
    );
  });

  it("loads earlier entries on request", async () => {
    const user = userEvent.setup();
    seed({ logs: { message }, hasHitEndOfList: false });
    renderLog();

    const button = screen.getByRole("button", { name: "Load Earlier Entries" });
    await user.click(button);
    expect(loadMoreLogsIfPresent).toHaveBeenCalled();

    // The button stays, busy, so focus stays on it, and says what it found.
    act(() => useGameLogStore.setState({ loading: true }));
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute("aria-busy", "true");
    const earlier = {
      ...message,
      id: "earlier",
      timestamp: new Date(2026, 10, 20, 19, 0),
    };
    act(() =>
      useGameLogStore.setState({
        loading: false,
        logs: { earlier, message },
      }),
    );
    expect(button).toHaveFocus();
    expect(useAppState.getState().announcement).toBe("Loaded 1 earlier entry");
  });

  it("deletes a roll at once, says so, and keeps focus in the log", async () => {
    const user = userEvent.setup();
    const deleteLog = vi.fn(() => {
      useGameLogStore.setState({ logs: { message } });
      return Promise.resolve();
    });
    useGameStore.setState({ gamePermissions: GamePermission.Guide });
    seed({ logs: { message, roll }, deleteLog });
    renderLog();

    await user.click(
      screen.getByRole("button", { name: "More actions for Edge" }),
    );
    await user.click(await screen.findByRole("menuitem", { name: "Delete" }));
    expect(deleteLog).toHaveBeenCalledWith("roll");
    await waitFor(() =>
      expect(useAppState.getState().announcement).toBe("Deleted Edge"),
    );
    await waitFor(() =>
      expect(screen.getByRole("region", { name: "Game log" })).toHaveFocus(),
    );
  });

  it("gives viewers no composer", () => {
    useGameStore.setState({ gamePermissions: GamePermission.Viewer });
    renderLog();

    expect(
      screen.queryByLabelText("Message to the game log"),
    ).not.toBeInTheDocument();
  });

  it("says when the log is empty", () => {
    renderLog();
    expect(screen.getByText(/no (logs|rolls or messages) yet/i)).toBeVisible();
  });

  it("says when the log couldn't load", () => {
    seed({ error: "Nope" });
    renderLog();
    expect(screen.getByText("Error loading logs")).toBeInTheDocument();
  });

  it("marks the log seen when it opens and when it closes", () => {
    const { rerender } = renderLog(false);
    expect(updateLastSeenLogDate).not.toHaveBeenCalled();

    rerender(<GameLog open />);
    expect(updateLastSeenLogDate).toHaveBeenCalledWith("game", "me");

    rerender(<GameLog open={false} />);
    expect(updateLastSeenLogDate).toHaveBeenCalledTimes(2);
  });

  it("keeps the unread count at 0 while it is open", () => {
    useAppState.setState({ gameLogNotificationCount: 3, openGameLogs: [] });
    const { rerender, unmount } = renderLog(false);
    expect(useAppState.getState().gameLogNotificationCount).toBe(3);

    rerender(<GameLog open />);
    expect(useAppState.getState().gameLogNotificationCount).toBe(0);
    act(() => useAppState.getState().setGameLogNotificationCount(4));
    expect(useAppState.getState().gameLogNotificationCount).toBe(0);

    rerender(<GameLog open={false} />);
    act(() => useAppState.getState().setGameLogNotificationCount(5));
    expect(useAppState.getState().gameLogNotificationCount).toBe(5);

    rerender(<GameLog open />);
    unmount();
    act(() => useAppState.getState().setGameLogNotificationCount(6));
    expect(useAppState.getState().gameLogNotificationCount).toBe(6);
  });
});

describe("GameLog filters", () => {
  it("offers All, Chat and Mine, and keeps the choice for the game", async () => {
    const user = userEvent.setup();
    const setFilter = vi.fn();
    seed({ logs: { message }, setFilter });
    renderLog();

    await user.click(screen.getByRole("button", { name: "Show: All" }));
    expect(
      (await screen.findAllByRole("menuitemradio")).map(
        (item) => item.textContent,
      ),
    ).toEqual(["All", "Chat", "Mine"]);
    await user.click(screen.getByRole("menuitemradio", { name: "Chat" }));
    expect(setFilter).toHaveBeenCalledWith("game", "chat");
  });

  it("offers no Mine in a solo game, where every entry is the player's own", async () => {
    const user = userEvent.setup();
    useGameStore.setState({ game: { gameType: GameType.Solo } as IGame });
    seed({ logs: { message }, filters: { game: "mine" } });
    renderLog();

    await user.click(screen.getByRole("button", { name: "Show: All" }));
    expect(
      (await screen.findAllByRole("menuitemradio")).map(
        (item) => item.textContent,
      ),
    ).toEqual(["All", "Chat"]);
  });

  it("says so when there are no messages yet under Chat", () => {
    seed({ filters: { game: "chat" } });
    renderLog();

    expect(screen.getByRole("button", { name: "Show: Chat" })).toBeVisible();
    expect(screen.getByText("No messages yet")).toBeVisible();
  });

  it("reads how many entries a switch found, once, and only while the log is open", () => {
    vi.useFakeTimers();
    const announced = () => useAppState.getState().announcement;
    const wait = () =>
      act(() => vi.advanceTimersByTime(SEARCH_RESULTS_ANNOUNCE_DELAY_MS));
    useAppState.setState({ announcement: null });
    seed({
      logs: { message },
      filters: { game: "chat" },
      filterSwitch: { filter: "chat", count: 1 },
    });
    const { rerender } = renderLog(false);
    wait();
    expect(announced()).toBe(null);

    rerender(<GameLog open />);
    wait();
    expect(announced()).toBe("Showing 1 message");

    // A later message changes the list, not what the switch found.
    act(() => useAppState.setState({ announcement: null }));
    const reply = { ...message, id: "reply", uid: "me" };
    act(() => useGameLogStore.setState({ logs: { message, reply } }));
    wait();
    expect(announced()).toBe(null);

    // Closing the log forgets the switch, so opening it again reads nothing.
    rerender(<GameLog open={false} />);
    rerender(<GameLog open />);
    wait();
    expect(announced()).toBe(null);
    vi.useRealTimers();
  });
});
