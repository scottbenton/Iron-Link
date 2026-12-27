import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { useGameLogStore } from "stores/gameLog.store";

import { TestWrapper } from "tests/TestWrapper";

import { GameLogDTO, GameLogRepository } from "repositories/gameLog.repository";
import { RollResult, RollType } from "repositories/shared.types";

import { GameLogService, IStatRoll, LogType } from "services/gameLog.service";

import { DieRerollDialog } from "../DieRerollDialog";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

const roll: IStatRoll = {
  id: "roll",
  logType: LogType.ROLL,
  timestamp: new Date(0),
  gameId: "game",
  characterId: null,
  uid: "uid",
  guidesOnly: false,
  type: RollType.Stat,
  rollLabel: "edge",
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

let savedLog: GameLogDTO | undefined;

beforeEach(() => {
  savedLog = undefined;
  vi.spyOn(GameLogRepository, "insertGameLog").mockImplementation(
    async (logId, log) => {
      savedLog = log as GameLogDTO;
      return logId;
    },
  );
  vi.spyOn(GameLogRepository, "getGameLogFromID").mockImplementation(
    async () => savedLog as GameLogDTO,
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  useGameLogStore.getState().reset();
});

function openDialog(overrides: Partial<IStatRoll> = {}) {
  render(
    <DieRerollDialog
      open
      handleClose={vi.fn()}
      rollId={roll.id}
      roll={{ ...roll, ...overrides }}
    />,
    { wrapper: TestWrapper },
  );
  return within(screen.getByRole("dialog"));
}

it("marks a roll as rerolled before and after it is saved", async () => {
  const user = userEvent.setup();
  // The new challenge die shows the same 4.
  vi.spyOn(Math, "random").mockReturnValue(0.35);
  const dialog = openDialog();

  await user.click(
    dialog.getByRole("button", { name: "Reroll First challenge die" }),
  );
  expect(dialog.getByText(/^Edge: Weak Hit\. Rerolled\./)).toBeInTheDocument();

  await user.click(dialog.getByRole("button", { name: "Save Roll" }));
  expect(await GameLogService.getGameLogFromID(roll.id)).toMatchObject({
    challenge1: 4,
    result: RollResult.WeakHit,
    rerolled: true,
  });
});

it("saves the roll as it was when no die is rerolled", async () => {
  const user = userEvent.setup();
  const dialog = openDialog();

  await user.click(dialog.getByRole("button", { name: "Save Roll" }));
  expect(await GameLogService.getGameLogFromID(roll.id)).toEqual(roll);
});

it("totals the roll again with a new action die", async () => {
  const user = userEvent.setup();
  vi.spyOn(Math, "random").mockReturnValue(0.99);
  const dialog = openDialog();

  await user.click(dialog.getByRole("button", { name: "Reroll Action die" }));
  await user.click(dialog.getByRole("button", { name: "Save Roll" }));
  expect(await GameLogService.getGameLogFromID(roll.id)).toMatchObject({
    action: 6,
    actionTotal: 8,
    result: RollResult.StrongHit,
  });
});

it("scores burned momentum against a new challenge die", async () => {
  const user = userEvent.setup();
  vi.spyOn(Math, "random").mockReturnValue(0.99);
  const dialog = openDialog({
    momentumBurned: 8,
    result: RollResult.StrongHit,
  });

  await user.click(
    dialog.getByRole("button", { name: "Reroll First challenge die" }),
  );
  await user.click(dialog.getByRole("button", { name: "Save Roll" }));
  // 8 beats the 7 and not the new 10. The dice alone would be a miss.
  expect(await GameLogService.getGameLogFromID(roll.id)).toMatchObject({
    challenge1: 10,
    momentumBurned: 8,
    result: RollResult.WeakHit,
  });
});
