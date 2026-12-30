import { Datasworn } from "@datasworn-community/core";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NodeViewProps } from "@tiptap/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useAppState } from "stores/appState.store";
import { useDataswornTreeStore } from "stores/dataswornTree.store";
import { useGameLogStore } from "stores/gameLog.store";

import { TestWrapper } from "tests/TestWrapper";

import { RollResult, RollType } from "repositories/shared.types";

import { IGameLog, LogType } from "services/gameLog.service";

import { LogEntryNode } from "../LogEntryNode";

// Pins what a roll embedded in a note shows: the roll once it loads (what
// was rolled and its result), closed until opened, and a message when it
// can't load.

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

const initialTree = useDataswornTreeStore.getState();

const reactUnderFireId = "move:starforged/combat/react_under_fire";
const weakHitText =
  "You avoid the worst of the danger or overcome the obstacle, but not without a cost.";

/** A move the game holds, so its roll has outcome text to open to. */
function holdReactUnderFire() {
  useDataswornTreeStore.setState((state) => {
    state.moves.moveMap = {
      [reactUnderFireId]: {
        name: "React Under Fire",
        roll_type: "action_roll",
        outcomes: {
          strong_hit: { text: "You succeed." },
          weak_hit: { text: weakHitText },
          miss: { text: "You fail." },
        },
      } as unknown as Datasworn.Move,
    };
  });
}

/** React Under Fire +edge: a weak hit. */
const reactUnderFireWeakHit = {
  type: RollType.Stat as const,
  moveId: reactUnderFireId,
  rollLabel: "edge",
  statKey: "edge",
  action: 2,
  actionTotal: 4,
  modifier: 2,
  adds: 0,
  challenge1: 3,
  challenge2: 8,
  matchedNegativeMomentum: false,
  momentumBurned: null,
  result: RollResult.WeakHit,
};

const base = {
  id: "log-1",
  logType: LogType.ROLL as const,
  timestamp: new Date(0),
  gameId: "game-1",
  characterId: null,
  uid: null,
  guidesOnly: false,
};

function renderNode(logId: string | undefined, load: () => Promise<IGameLog>) {
  useGameLogStore.setState({ getGameLog: load });
  const props = {
    node: { attrs: { logId } },
    selected: false,
  } as unknown as NodeViewProps;
  return render(
    <TestWrapper>
      <LogEntryNode {...props} />
    </TestWrapper>,
  );
}

describe("LogEntryNode", () => {
  beforeEach(() => {
    useGameLogStore.setState({ getGameLog: () => new Promise(() => {}) });
    useDataswornTreeStore.setState(initialTree, true);
  });

  it("shows a stat roll's stat and result", async () => {
    renderNode("log-1", () =>
      Promise.resolve({
        ...base,
        type: RollType.Stat,
        rollLabel: "iron",
        statKey: "iron",
        action: 5,
        actionTotal: 8,
        modifier: 3,
        adds: 0,
        challenge1: 2,
        challenge2: 6,
        matchedNegativeMomentum: false,
        momentumBurned: null,
        result: RollResult.StrongHit,
      }),
    );
    expect((await screen.findAllByText(/Strong Hit/i)).length).toBeGreaterThan(
      0,
    );
    expect(screen.getAllByText(/Iron/).length).toBeGreaterThan(0);
  });

  it("shows an oracle roll's oracle and result", async () => {
    renderNode("log-1", () =>
      Promise.resolve({
        ...base,
        type: RollType.OracleTable,
        rollLabel: "Action",
        oracleId: "",
        roll: 42,
        result: "Bolster",
        match: false,
        cursedDieRoll: null,
        cursedDieAdditiveResult: null,
        wasCursed: null,
      }),
    );
    expect((await screen.findAllByText(/Bolster/)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Action/).length).toBeGreaterThan(0);
  });

  it("draws an oracle roll as a card with nothing to open, read by its summary", async () => {
    renderNode("log-1", () =>
      Promise.resolve({
        ...base,
        type: RollType.OracleTable,
        rollLabel: "Action",
        oracleId: "",
        roll: 42,
        result: "Bolster",
        match: false,
        cursedDieRoll: null,
        cursedDieAdditiveResult: null,
        wasCursed: null,
      }),
    );
    expect(
      await screen.findByText("Action: Bolster. Roll 42."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("draws a stat roll made without a move as a card with nothing to open, read by its summary", async () => {
    renderNode("log-1", () =>
      Promise.resolve({
        ...base,
        ...reactUnderFireWeakHit,
        moveId: undefined,
      }),
    );
    expect(
      await screen.findByText(
        "Edge: Weak Hit. Action die 2 plus 2, total 4. Challenge dice 3 and 8.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("names a move's card by the roll's summary, and opens it to the move's outcome text", async () => {
    holdReactUnderFire();
    const user = userEvent.setup();
    renderNode("log-1", () =>
      Promise.resolve({ ...base, ...reactUnderFireWeakHit }),
    );
    const card = await screen.findByRole("button", {
      name: "React Under Fire, Edge: Weak Hit. Action die 2 plus 2, total 4. Challenge dice 3 and 8.",
    });
    expect(card).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText(weakHitText)).toBeNull();
    await user.click(card);
    expect(card).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(weakHitText)).toBeInTheDocument();
  });

  it("draws a move's dice and outcome on its closed row", async () => {
    holdReactUnderFire();
    renderNode("log-1", () =>
      Promise.resolve({ ...base, ...reactUnderFireWeakHit }),
    );
    const card = await screen.findByRole("button", { name: /Weak Hit/ });
    expect(within(card).getByText("Weak Hit")).toBeInTheDocument();
    for (const die of ["2", "4", "3", "8"]) {
      expect(within(card).getAllByText(die).length).toBeGreaterThan(0);
    }
  });

  it("opens a move to its outcome text alone", async () => {
    holdReactUnderFire();
    const user = userEvent.setup();
    renderNode("log-1", () =>
      Promise.resolve({ ...base, ...reactUnderFireWeakHit }),
    );
    const card = await screen.findByRole("button", { name: /Weak Hit/ });
    await user.click(card);
    const panel = document.getElementById(
      card.getAttribute("aria-controls") ?? "",
    );
    expect(panel).not.toBeNull();
    const opened = within(panel as HTMLElement);
    expect(opened.getByText(weakHitText)).toBeInTheDocument();
    expect(opened.queryByText("Weak Hit")).toBeNull();
    expect(opened.queryByText("8")).toBeNull();
  });

  it("follows the open game's copy, and keeps the last one it held", async () => {
    const roll = { ...base, ...reactUnderFireWeakHit, moveId: undefined };
    renderNode("log-1", () => Promise.reject(new Error("offline")));
    act(() => useAppState.getState().addRoll("log-1", roll));
    expect((await screen.findAllByText(/Weak Hit/)).length).toBeGreaterThan(0);

    act(() =>
      useGameLogStore.setState({
        logs: { "log-1": { ...roll, result: RollResult.StrongHit } },
      }),
    );
    expect(screen.getAllByText(/Strong Hit/).length).toBeGreaterThan(0);

    act(() => {
      useGameLogStore.setState({ logs: {} });
      useAppState.getState().clearAllRolls();
    });
    expect(screen.getAllByText(/Strong Hit/).length).toBeGreaterThan(0);
  });

  it("says when the roll can't load", async () => {
    renderNode("log-1", () => Promise.reject(new Error("offline")));
    expect(await screen.findByText("Failed to load log")).toBeInTheDocument();
  });

  it("says when the node has no roll", async () => {
    renderNode(undefined, () => new Promise(() => {}));
    expect(await screen.findByText("Log ID not set")).toBeInTheDocument();
  });
});
