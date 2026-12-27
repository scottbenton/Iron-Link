import { afterEach, describe, expect, it, vi } from "vitest";

import {
  AskTheOracle,
  TrackDTO,
  TracksRepository,
} from "repositories/tracks.repository";

import { TracksService } from "../tracks.service";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

const clockDTO: Partial<TrackDTO> = {
  id: "clock",
  type: "clock",
  label: "Doom",
  description: null,
  total_clock_segments: 6,
  completed_clock_segments: 0,
  is_completed: false,
  created_at: "2026-01-01T00:00:00Z",
};

const odds = [
  ["almost_certain", AskTheOracle.AlmostCertain],
  ["likely", AskTheOracle.Likely],
  ["fifty_fifty", AskTheOracle.FiftyFifty],
  ["unlikely", AskTheOracle.Unlikely],
  ["small_chance", AskTheOracle.SmallChance],
] as const;

describe("clock odds", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each(odds)("reads a stored %s as %s", (stored, oracleKey) => {
    vi.spyOn(TracksRepository, "listenToGameTracks").mockImplementation(
      (_gameId, onTrackChanges) => {
        const dto = { ...clockDTO, clock_oracle_key: stored };
        onTrackChanges({ clock: dto as TrackDTO }, [], true);
        return () => {};
      },
    );
    const onTrackChanges = vi.fn();

    TracksService.listenToGameTracks("game", onTrackChanges, vi.fn());

    expect(onTrackChanges).toHaveBeenCalledWith(
      { clock: expect.objectContaining({ oracleKey }) },
      [],
      true,
    );
  });

  it.each(odds)("stores %s for %s", async (stored, oracleKey) => {
    const updateTrack = vi
      .spyOn(TracksRepository, "updateTrack")
      .mockResolvedValue();

    await TracksService.updateClockSelectedOracle("clock", oracleKey);

    expect(updateTrack).toHaveBeenCalledWith("clock", {
      clock_oracle_key: stored,
    });
  });
});
