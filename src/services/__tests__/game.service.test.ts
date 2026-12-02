import { beforeEach, describe, expect, it, vi } from "vitest";

import { GameRepository, GameType } from "repositories/game.repository";
import { GamePlayersRepository } from "repositories/gamePlayers.repository";

import { GameService } from "../game.service";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

describe("GameService.createGame", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(GameRepository, "createGame").mockResolvedValue("game");
    vi.spyOn(GamePlayersRepository, "addPlayerToGame").mockResolvedValue();
  });

  it.each([
    [GameType.Guided, true, "guide"],
    [GameType.Guided, false, "player"],
    [GameType.Coop, false, "guide"],
    [GameType.Solo, false, "guide"],
  ] as const)(
    "adds the creator of a %s game (chose guide: %s) as a %s",
    async (gameType, creatorIsGuide, role) => {
      await GameService.createGame(
        "me",
        "Game",
        gameType,
        {},
        {},
        {},
        creatorIsGuide,
      );
      expect(GamePlayersRepository.addPlayerToGame).toHaveBeenCalledWith(
        "game",
        "me",
        role,
      );
    },
  );
});
