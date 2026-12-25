import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useAppState } from "stores/appState.store";
import { useTracksStore } from "stores/tracks.store";

import { RollType } from "repositories/shared.types";
import { TrackStatus, TrackTypes } from "repositories/tracks.repository";

import { IOracleTableRoll, LogType } from "services/gameLog.service";
import { ITrack } from "services/tracks.service";

import { useRollClockProgress } from "../useRollClockProgress";

const rollOracle = vi.hoisted(() => vi.fn());

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("pages/games/hooks/useRollOracleAndAddToLog", () => ({
  useRollOracleAndAddToLog: () => rollOracle,
}));
vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameIdOptional: () => "game",
}));

const yes: IOracleTableRoll = {
  id: "ask",
  logType: LogType.ROLL,
  type: RollType.OracleTable,
  rollLabel: "Likely",
  timestamp: new Date(0),
  gameId: "game",
  characterId: null,
  uid: "me",
  guidesOnly: false,
  roll: 12,
  result: "Yes",
  oracleId: "oracle_rollable:starforged/core/ask_the_oracle/likely",
  match: false,
  cursedDieRoll: null,
  cursedDieAdditiveResult: null,
  wasCursed: null,
};

const advance = vi.fn();
const initialTracks = useTracksStore.getState();

beforeEach(() => {
  useTracksStore.setState({
    tracks: {
      doom: {
        id: "doom",
        type: TrackTypes.Clock,
        label: "Doom",
        segments: 6,
        value: 2,
        status: TrackStatus.Active,
        createdDate: new Date(2026, 0, 2),
      } as ITrack,
    },
  });
});

afterEach(() => {
  cleanup();
  useAppState.setState({ practiceRolls: false });
  vi.clearAllMocks();
  useTracksStore.setState(initialTracks, true);
});

// TracksSection.test.tsx covers a no, which leaves the clock.
function rollDoomYes(practice = false) {
  rollOracle.mockReturnValue({ id: "ask", result: yes });
  const { result: hook } = renderHook(() =>
    useRollClockProgress((_id, saved) => saved, advance),
  );
  // Practice goes on after the hook has mounted, as the checkbox does.
  if (practice) act(() => useAppState.setState({ practiceRolls: true }));
  act(() => hook.current("doom"));
}

describe("rolling a clock's progress", () => {
  it("advances the clock on a yes, and says both in one announcement", () => {
    rollDoomYes();

    expect(advance).toHaveBeenCalledWith("doom", 3);
    expect(useAppState.getState().announcement).toMatch(
      /^Rolled .* Clock Doom progressed by 1 segment\(s\) for a total of 3 of 6 segments$/,
    );
  });

  it("leaves the clock on a practice yes, and says only what was rolled", () => {
    rollDoomYes(true);

    expect(advance).not.toHaveBeenCalled();
    const announcement = useAppState.getState().announcement;
    expect(announcement).toMatch(/^Practice roll: /);
    expect(announcement).not.toMatch(/Clock/);
  });
});
