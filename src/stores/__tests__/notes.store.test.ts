import { beforeEach, describe, expect, it, vi } from "vitest";

import { GameType } from "repositories/game.repository";
import { ReadPermissions } from "repositories/shared.types";

import { GamePlayerRole } from "services/game.service";

import { onlyGuidesCanReadNote, useNotesStore } from "../notes.store";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

describe("moveTab", () => {
  beforeEach(() => {
    useNotesStore.setState({ noteTabOrder: ["a", "b", "c", "d"] });
  });

  it("puts the tab at the index, shifting the others", () => {
    useNotesStore.getState().moveTab("a", 2);
    expect(useNotesStore.getState().noteTabOrder).toEqual(["b", "c", "a", "d"]);
    useNotesStore.getState().moveTab("d", 0);
    expect(useNotesStore.getState().noteTabOrder).toEqual(["d", "b", "c", "a"]);
  });

  it("keeps the index inside the strip and ignores a tab that isn't open", () => {
    useNotesStore.getState().moveTab("b", 10);
    expect(useNotesStore.getState().noteTabOrder).toEqual(["a", "c", "d", "b"]);
    useNotesStore.getState().moveTab("missing", 0);
    expect(useNotesStore.getState().noteTabOrder).toEqual(["a", "c", "d", "b"]);
  });
});

describe("onlyGuidesCanReadNote", () => {
  const { OnlyGuides, OnlyAuthor, GuidesAndAuthor, AllPlayers, Public } =
    ReadPermissions;

  function check(
    readPermissions: ReadPermissions,
    gameType: GameType,
    authorRole: GamePlayerRole | undefined,
  ) {
    return onlyGuidesCanReadNote({ readPermissions }, gameType, authorRole);
  }

  it.each([GameType.Solo, GameType.Coop])(
    "in a %s game, where every member is a Guide, refuses only public notes",
    (gameType) => {
      const member = GamePlayerRole.Player;
      expect(check(OnlyGuides, gameType, member)).toBe(true);
      expect(check(OnlyAuthor, gameType, member)).toBe(true);
      expect(check(GuidesAndAuthor, gameType, member)).toBe(true);
      expect(check(AllPlayers, gameType, member)).toBe(true);
      expect(check(Public, gameType, member)).toBe(false);
    },
  );

  it("in a guided game, takes Guides' notes and refuses notes players read", () => {
    const { Guide, Player } = GamePlayerRole;
    expect(check(OnlyGuides, GameType.Guided, Player)).toBe(true);
    expect(check(OnlyAuthor, GameType.Guided, Guide)).toBe(true);
    expect(check(OnlyAuthor, GameType.Guided, Player)).toBe(false);
    expect(check(GuidesAndAuthor, GameType.Guided, Guide)).toBe(true);
    expect(check(GuidesAndAuthor, GameType.Guided, Player)).toBe(false);
    // A player may join later, so a note for all players never qualifies.
    expect(check(AllPlayers, GameType.Guided, Guide)).toBe(false);
    expect(check(Public, GameType.Guided, Guide)).toBe(false);
  });

  it("refuses a note whose author it doesn't know", () => {
    expect(check(OnlyAuthor, GameType.Coop, undefined)).toBe(false);
    expect(check(GuidesAndAuthor, GameType.Guided, undefined)).toBe(false);
  });
});
