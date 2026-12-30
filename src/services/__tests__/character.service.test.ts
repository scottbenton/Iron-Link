// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

import { CharacterRepository } from "repositories/character.repository";

import { CharacterService } from "../character.service";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

afterEach(() => vi.restoreAllMocks());

describe("updateCharacterPosition", () => {
  it.each([
    ["proactive", "has_initiative"],
    ["reactive", "no_initiative"],
    [null, "out_of_combat"],
  ])("saves %s with the initiative it stands for", async (position, stored) => {
    const update = vi
      .spyOn(CharacterRepository, "updateCharacter")
      .mockResolvedValue(undefined as never);

    await CharacterService.updateCharacterPosition("kira", position);

    expect(update).toHaveBeenCalledWith("kira", {
      position_state: position,
      initiative_status: stored,
    });
  });
});
