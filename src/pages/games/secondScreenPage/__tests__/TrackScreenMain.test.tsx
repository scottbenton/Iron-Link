import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useTracksStore } from "stores/tracks.store";

import { TestWrapper } from "tests/TestWrapper";

import { Difficulty, TrackStatus } from "repositories/tracks.repository";

import { ITrack } from "services/tracks.service";

import { TrackScreenMain } from "../TrackScreenMain";

// Pins what the second screen's track view tells a reader: the track's name
// as a heading, a progress track's ticks as a named progressbar, and a clock
// or scene challenge as a named image of its segments.

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

const base = {
  id: "track-1",
  description: "",
  status: TrackStatus.Active,
  createdDate: new Date(0),
};

function renderTrack(track: ITrack) {
  useTracksStore.setState({ tracks: { [track.id]: track } });
  return render(
    <TestWrapper>
      <TrackScreenMain trackId={track.id} />
    </TestWrapper>,
  );
}

describe("TrackScreenMain", () => {
  beforeEach(() => {
    useTracksStore.setState({ tracks: {} });
  });

  it("shows a progress track's ticks as a named progressbar", () => {
    renderTrack({
      ...base,
      label: "Find the lost ship",
      type: "vow",
      kind: "progress",
      difficulty: Difficulty.Dangerous,
      value: 14,
    });
    expect(
      screen.getByRole("heading", { name: "Find the lost ship" }),
    ).toBeInTheDocument();
    const bar = screen.getByRole("progressbar", { name: "Find the lost ship" });
    expect(bar).toHaveAttribute("aria-valuenow", "14");
    expect(bar).toHaveAttribute("aria-valuemax", "40");
    expect(bar).toHaveAttribute(
      "aria-valuetext",
      expect.stringContaining("3 of 10 boxes filled"),
    );
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("shows a clock's segments", () => {
    renderTrack({
      ...base,
      label: "The siege",
      type: "clock",
      kind: "clock",
      segments: 6,
      value: 2,
    });
    expect(
      screen.getByRole("heading", { name: "The siege" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /The siege.*2 of 6 segments filled/ }),
    ).toBeInTheDocument();
  });

  it("shows a scene challenge's progress and its four segment clock", () => {
    renderTrack({
      ...base,
      label: "Escape the hold",
      type: "scene_challenge",
      kind: "hybrid",
      segments: 4,
      difficulty: Difficulty.Formidable,
      value: 8,
      segmentsFilled: 3,
    });
    expect(
      screen.getByRole("progressbar", { name: "Escape the hold" }),
    ).toHaveAttribute("aria-valuenow", "8");
    expect(
      screen.getByRole("img", {
        name: /Escape the hold.*3 of 4 segments filled/,
      }),
    ).toBeInTheDocument();
  });
});
