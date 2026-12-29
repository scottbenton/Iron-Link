import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { sampleRolls } from "../../../docs/fixtures/rolls";
import { RollCard } from "../RollCard";
import { crewCursedAdds, islandNameCursed } from "../RollCard.fixtures";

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

  it("draws an oracle's roll before its result, with nothing to open", () => {
    render(<RollCard roll={sampleRolls.spaceSighting} variant="note" />);
    expect(screen.queryByRole("button")).toBeNull();
    const roll = screen.getByText("67");
    const result = screen.getByText("Power fails");
    expect(
      roll.compareDocumentPosition(result) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("puts a cursed oracle's chip and the cursed die's line on its row", () => {
    render(
      <>
        <RollCard roll={islandNameCursed} variant="note" />
        <RollCard roll={crewCursedAdds} variant="note" />
      </>,
    );
    // The cursed die's caption says Cursed too; the chip has its tone.
    expect(
      screen
        .getAllByText("Cursed")
        .some((element) => element.dataset.tone === "cursed"),
    ).toBe(true);
    expect(
      screen.getByText(
        "The cursed die adds: Bound to the ship, unable to sail another",
      ),
    ).toBeInTheDocument();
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
