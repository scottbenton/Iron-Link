import { afterEach, describe, expect, it, vi } from "vitest";

import {
  Difficulty,
  TrackDTO,
  TracksRepository,
} from "repositories/tracks.repository";

import { ITrack, TracksService } from "../tracks.service";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

afterEach(() => vi.restoreAllMocks());

const row = {
  id: "track",
  game_id: "game",
  label: "Track",
  description: null,
  type: "progress_track",
  progress_track_type: "journey",
  track_type: "expedition",
  track_difficulty: "epic",
  completed_ticks: 9,
  completed_clock_segments: 1,
  total_clock_segments: 0,
  clock_oracle_key: "likely",
  is_completed: false,
  created_at: "2026-01-01T00:00:00Z",
} satisfies TrackDTO;

function read(changes: Partial<TrackDTO>): ITrack {
  let track: ITrack | undefined;
  vi.spyOn(TracksRepository, "listenToGameTracks").mockImplementation(
    (_gameId, onTrackChanges) => {
      onTrackChanges({ track: { ...row, ...changes } }, [], true);
      return () => {};
    },
  );
  TracksService.listenToGameTracks(
    "game",
    (tracks) => (track = tracks.track),
    () => {},
  );
  return track!;
}

describe("reading tracks", () => {
  it("takes the type from its key and the shape from the stored kind", () => {
    expect(read({})).toMatchObject({
      type: "expedition",
      kind: "progress",
      value: 9,
      difficulty: Difficulty.Epic,
    });
    expect(
      read({ type: "scene_challenge", track_type: "scene_challenge" }),
    ).toMatchObject({ kind: "hybrid", segments: 4, segmentsFilled: 1 });
  });

  it("reads a row that names only the enums", () => {
    expect(read({ track_type: null }).type).toBe("journey");
    expect(read({ track_type: null, type: "clock" })).toMatchObject({
      type: "clock",
      kind: "clock",
    });
  });
});

describe("creating tracks", () => {
  it.each([
    ["expedition", "journey"],
    ["combat", "combat"],
    ["delve", "vow"],
  ])("writes %s with the enum %s beside it", async (trackType, enumType) => {
    const create = vi
      .spyOn(TracksRepository, "createTrack")
      .mockResolvedValue("track");
    await TracksService.createProgressTrack(
      "game",
      trackType,
      "Track",
      undefined,
      Difficulty.Epic,
    );
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "progress_track",
        track_type: trackType,
        progress_track_type: enumType,
      }),
    );
  });
});
