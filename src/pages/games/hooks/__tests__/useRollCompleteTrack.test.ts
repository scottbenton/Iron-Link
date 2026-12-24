/**
 * Both track completion hooks: a progress track's
 * (`useRollCompleteProgressTrack`) and a legacy track's
 * (`useRollCompleteSpecialTrack`), which roll and save the same way.
 */
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useAppState } from "stores/appState.store";
import { useGameLogStore } from "stores/gameLog.store";

import { TrackTypes } from "repositories/tracks.repository";

import { IGameLog } from "services/gameLog.service";

import { useRollCompleteProgressTrack } from "../useRollCompleteProgressTrack";
import { useRollCompleteSpecialTrack } from "../useRollCompleteSpecialTrack";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("stores/auth.store", () => ({ useUID: () => "me" }));
vi.mock("pages/games/characterSheet/hooks/useCharacterId", () => ({
  useCharacterIdOptional: () => "kira",
}));
vi.mock("pages/games/characterSheet/hooks/useCanEditCharacter", () => ({
  useCanEditCharacter: () => true,
}));
vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameId: () => "game",
}));

const createLog = vi.fn<(id: string, log: IGameLog) => Promise<string>>(() =>
  Promise.resolve("saved"),
);
const initialLog = useGameLogStore.getState();

beforeEach(() => {
  useGameLogStore.setState({ createLog });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  useGameLogStore.setState(initialLog, true);
  useAppState.getState().clearAllRolls();
});

const tracks = [
  {
    kind: "a progress track",
    label: "Find the Hollow Crown",
    progress: 7,
    roll: () => {
      const { result } = renderHook(() => useRollCompleteProgressTrack());
      act(() => {
        result.current(
          TrackTypes.Vow,
          "Find the Hollow Crown",
          28,
          "move:starforged/quest/fulfill_your_vow",
        );
      });
    },
  },
  {
    kind: "a legacy track",
    label: "Quests",
    progress: 3,
    roll: () => {
      const { result } = renderHook(() => useRollCompleteSpecialTrack());
      act(() => {
        result.current(
          "quests",
          "Quests",
          12,
          "move:starforged/legacy/continue_a_legacy",
        );
      });
    },
  },
];

describe.each(tracks)("rolling $kind", ({ label, progress, roll }) => {
  it("saves the roll, shows its card with its id and announces it", () => {
    roll();

    const [id, saved] = createLog.mock.calls[0];
    expect(saved).toMatchObject({
      id,
      gameId: "game",
      trackProgress: progress,
    });
    expect(useAppState.getState().visibleRolls).toEqual([{ id, roll: saved }]);
    expect(useAppState.getState().announcement).toMatch(
      new RegExp(`^Rolled .*${label}`),
    );
  });
});
