import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DieFace, DieFaceValue } from "../../DieFace";
import { MoveRollGroup } from "../MoveRollGroup";

/** The die's drawing when it rests on `face`. */
function faceSvg(face: DieFaceValue) {
  return render(<DieFace face={face} />).container.querySelector("svg")
    ?.outerHTML;
}

describe("MoveRollGroup", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("lands each button's die on the action die its roll returns", () => {
    // The die starts on five, and a roll that returns nothing never lands
    // on the face already showing, so only a landed action die shows five.
    const onRoll = vi.fn(() => 5);
    render(
      <MoveRollGroup
        moveName="Face Danger"
        label="Roll with"
        options={[{ id: "edge", label: "Edge", value: 2 }]}
        onRoll={onRoll}
      />,
    );
    const button = screen.getByRole("button", { name: /edge/i });

    fireEvent.click(button);
    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(onRoll).toHaveBeenCalledWith(
      expect.objectContaining({ id: "edge" }),
    );
    expect(button.querySelector("svg")?.outerHTML).toBe(faceSvg(5));
  });
});
