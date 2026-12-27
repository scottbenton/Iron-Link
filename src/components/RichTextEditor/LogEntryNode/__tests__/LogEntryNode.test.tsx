import { Datasworn } from "@datasworn-community/core";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NodeViewProps } from "@tiptap/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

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

  it("starts closed, its header naming the roll, and opens on a click", async () => {
    const user = userEvent.setup();
    renderNode("log-1", () =>
      Promise.resolve({
        ...base,
        type: RollType.Stat,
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
      }),
    );
    const header = await screen.findByRole("button", { name: /Weak Hit/i });
    expect(header).toHaveAttribute("aria-expanded", "false");
    await user.click(header);
    expect(header).toHaveAttribute("aria-expanded", "true");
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

  it("says when the roll can't load", async () => {
    renderNode("log-1", () => Promise.reject(new Error("offline")));
    expect(await screen.findByText("Failed to load log")).toBeInTheDocument();
  });

  it("says when the node has no roll", async () => {
    renderNode(undefined, () => new Promise(() => {}));
    expect(await screen.findByText("Log ID not set")).toBeInTheDocument();
  });
});
