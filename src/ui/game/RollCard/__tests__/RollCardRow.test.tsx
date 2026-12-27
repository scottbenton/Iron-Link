import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { sampleRolls } from "../../../docs/fixtures/rolls";
import { RollCard } from "../RollCard";

// The row a note card (a roll in a note) draws, read through the
// card, which is the only thing that draws it.

describe("RollCardRow", () => {
  it("puts a match's chip on a move's row", () => {
    render(
      <RollCard
        roll={sampleRolls.faceDangerStrongHit}
        variant="note"
        details={<p>You avoid the danger.</p>}
      />,
    );
    const card = screen.getByRole("button", { name: /Strong Hit/ });
    expect(within(card).getByText("Match")).toBeInTheDocument();
    expect(within(card).getByText("Strong Hit")).toBeInTheDocument();
  });

  it("puts burned momentum on a move's row", () => {
    render(
      <RollCard
        roll={sampleRolls.compelBurnedMomentum}
        variant="note"
        details={<p>They do what you want.</p>}
      />,
    );
    const card = screen.getByRole("button", { name: /Burned 9 momentum/ });
    expect(within(card).getAllByText("9").length).toBeGreaterThan(0);
  });
});
