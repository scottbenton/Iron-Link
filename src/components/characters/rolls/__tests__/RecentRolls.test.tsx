/**
 * The cards of the last few rolls: newest last, three
 * at most, each dismissed on its own or all at once. They are toasts over
 * the page, and the activity dock on a phone's game page.
 */
import {
  act,
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Dialog, DialogBody } from "ui/components/Dialog";
import { toast } from "ui/components/Toast";

import { useAppState } from "stores/appState.store";

import { TestWrapper } from "tests/TestWrapper";

import { RollResult, RollType } from "repositories/shared.types";

import { IStatRoll, LogType } from "services/gameLog.service";

import { RecentRolls } from "../RecentRolls";
import { RecentRollsDock } from "../RecentRollsDock";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

function statRoll(id: string, rollLabel: string): IStatRoll {
  return {
    id,
    logType: LogType.ROLL,
    timestamp: new Date(0),
    gameId: "game",
    characterId: null,
    uid: "uid",
    guidesOnly: false,
    type: RollType.Stat,
    rollLabel,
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
  };
}

function addRolls(...labels: string[]) {
  act(() => {
    labels.forEach((label) =>
      useAppState.getState().addRoll(undefined, statRoll(label, label)),
    );
  });
}

function shownRollIds() {
  return useAppState.getState().visibleRolls.map(({ roll }) => roll.id);
}

afterEach(async () => {
  act(() => toast.dismissAll());
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 250));
  });
  cleanup();
  act(() => useAppState.getState().clearAllRolls());
});

describe("recent rolls over the page", () => {
  it("shows the three newest rolls as toasts", async () => {
    render(<RecentRolls />, { wrapper: TestWrapper });
    addRolls("Edge", "Heart", "Iron", "Shadow");

    for (const label of ["Heart", "Iron", "Shadow"]) {
      expect(
        await screen.findByRole("button", { name: `Dismiss ${label}` }),
      ).toBeInTheDocument();
    }
    expect(
      screen.queryByRole("button", { name: "Dismiss Edge" }),
    ).not.toBeInTheDocument();
  });

  it("clears a roll when its card is dismissed", async () => {
    const user = userEvent.setup();
    render(<RecentRolls />, { wrapper: TestWrapper });
    addRolls("Edge", "Heart");

    await user.click(
      await screen.findByRole("button", { name: "Dismiss Edge" }),
    );
    await waitFor(() => expect(shownRollIds()).toEqual(["Heart"]));
  });

  it("clears every roll with the toasts' Clear All", async () => {
    const user = userEvent.setup();
    render(<RecentRolls />, { wrapper: TestWrapper });
    addRolls("Edge", "Heart");

    await user.click(await screen.findByRole("button", { name: /clear all/i }));
    await waitFor(() => expect(shownRollIds()).toEqual([]));
  });

  it("steps aside for a phone's dock and comes back, keeping the rolls", async () => {
    const { rerender } = render(
      <RecentRolls>
        <RecentRollsDock />
      </RecentRolls>,
      { wrapper: TestWrapper },
    );
    addRolls("Edge");

    const region = screen.getByRole("region", { name: "Recent rolls" });
    expect(
      within(region).getByRole("button", { name: "Dismiss Edge" }),
    ).toBeInTheDocument();
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 250));
    });
    expect(
      screen.getAllByRole("button", { name: "Dismiss Edge" }),
    ).toHaveLength(1);

    rerender(<RecentRolls />);
    expect(
      await screen.findByRole("button", { name: "Dismiss Edge" }),
    ).toBeInTheDocument();
    expect(shownRollIds()).toEqual(["Edge"]);
  });
});

describe("practice rolls", () => {
  function addPracticeRoll(label: string) {
    act(() => {
      useAppState
        .getState()
        .addRoll(undefined, statRoll(label, label), { practice: true });
    });
  }

  // The card around a Dismiss button, if it is a practice roll's.
  function practiceCard(dismiss: HTMLElement) {
    return dismiss.closest<HTMLElement>("[data-practice]");
  }

  it("marks a practice roll's toast with its outline, in words and for screen readers", async () => {
    render(<RecentRolls />, { wrapper: TestWrapper });
    addRolls("Edge");
    addPracticeRoll("Heart");

    const card = practiceCard(
      await screen.findByRole("button", { name: "Dismiss Heart" }),
    );
    expect(card).not.toBeNull();
    expect(within(card!).getByText("Practice, not saved")).toBeInTheDocument();
    expect(
      within(card!).getByText(/^Practice, not saved\. /),
    ).toBeInTheDocument();
    expect(
      practiceCard(screen.getByRole("button", { name: "Dismiss Edge" })),
    ).toBeNull();
  });

  it("marks it in a phone's dock too", () => {
    render(<RecentRollsDock />, { wrapper: TestWrapper });
    addPracticeRoll("Heart");

    const region = screen.getByRole("region", { name: "Recent rolls" });
    const card = practiceCard(
      within(region).getByRole("button", { name: "Dismiss Heart" }),
    );
    expect(card).not.toBeNull();
    expect(within(card!).getByText("Practice, not saved")).toBeInTheDocument();
  });
});

describe("recent rolls on a phone's game page", () => {
  it("keeps the docked rolls in place over a library dialog", async () => {
    function Page(props: { dialogOpen: boolean }) {
      return (
        <RecentRolls>
          <RecentRollsDock />
          <Dialog open={props.dialogOpen} onClose={() => {}}>
            <DialogBody>Move</DialogBody>
          </Dialog>
        </RecentRolls>
      );
    }
    const { rerender } = render(<Page dialogOpen={false} />, {
      wrapper: TestWrapper,
    });
    addRolls("Edge");
    const region = screen.getByRole("region", { name: "Recent rolls" });
    expect(region).not.toHaveAttribute("data-above-modals");

    rerender(<Page dialogOpen />);
    await screen.findByText("Move");
    // The same dock, not a new one, raised over the dialog; no toast.
    expect(screen.getByRole("region", { name: "Recent rolls" })).toBe(region);
    expect(region).toHaveAttribute("data-above-modals");
    expect(region).toHaveAttribute("data-toast-viewport");
    expect(
      screen.getAllByRole("button", { name: "Dismiss Edge" }),
    ).toHaveLength(1);

    rerender(<Page dialogOpen={false} />);
    await waitFor(() =>
      expect(region).not.toHaveAttribute("data-above-modals"),
    );
    expect(shownRollIds()).toEqual(["Edge"]);
  });

  it("opens every roll in the dock's own sheet", async () => {
    const user = userEvent.setup();
    render(<RecentRollsDock />, { wrapper: TestWrapper });
    addRolls("Edge", "Heart");

    await user.click(screen.getByRole("button", { name: "2 recent rolls" }));
    const sheet = await screen.findByRole("dialog", { name: "Recent rolls" });
    expect(
      within(sheet).getByRole("button", { name: "Dismiss Edge" }),
    ).toBeInTheDocument();
    // Dismissing a card hands focus to the card that takes its place.
    await user.click(
      within(sheet).getByRole("button", { name: "Dismiss Heart" }),
    );
    expect(
      within(sheet).getByRole("button", { name: "Dismiss Edge" }),
    ).toHaveFocus();
    // Its own sheet covers the dock rather than the dock rising over it.
    expect(
      screen.getByRole("region", { name: "Recent rolls", hidden: true }),
    ).not.toHaveAttribute("data-above-modals");
  });

  it("docks the newest roll, with the rest behind a count", () => {
    render(<RecentRollsDock />, { wrapper: TestWrapper });
    addRolls("Edge", "Heart");

    const region = screen.getByRole("region", { name: "Recent rolls" });
    expect(
      within(region).getByRole("button", { name: "Dismiss Heart" }),
    ).toBeInTheDocument();
    expect(
      within(region).getByRole("button", { name: "2 recent rolls" }),
    ).toBeInTheDocument();
  });
});
