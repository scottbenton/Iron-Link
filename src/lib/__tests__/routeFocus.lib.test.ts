import { describe, expect, it } from "vitest";

import { getRouteFocusKey } from "../routeFocus.lib";

describe("getRouteFocusKey", () => {
  it("treats a game's overview, characters and Add Character as one page", () => {
    expect(getRouteFocusKey("/games/abc")).toBe("/games/abc");
    expect(getRouteFocusKey("/games/abc/")).toBe("/games/abc");
    expect(getRouteFocusKey("/games/abc/c/kai")).toBe("/games/abc");
    expect(getRouteFocusKey("/games/abc/create")).toBe("/games/abc");
  });

  it("keeps the second screen and Create Game as their own pages", () => {
    expect(getRouteFocusKey("/games/abc/display")).toBe("/games/abc/display");
    expect(getRouteFocusKey("/games/create")).toBe("/games/create");
    expect(getRouteFocusKey("/games")).toBe("/games");
  });

  it("treats every section of an entry as the entry", () => {
    const entry = "/worlds/w/categories/c/entries/e";
    expect(getRouteFocusKey(entry)).toBe(entry);
    expect(getRouteFocusKey(`${entry}/`)).toBe(entry);
    expect(getRouteFocusKey(`${entry}/places`)).toBe(entry);
    expect(getRouteFocusKey(`${entry}/map`)).toBe(entry);
  });

  it("keeps other world destinations apart", () => {
    expect(getRouteFocusKey("/worlds/w")).toBe("/worlds/w");
    expect(getRouteFocusKey("/worlds/w/categories/c")).toBe(
      "/worlds/w/categories/c",
    );
    expect(getRouteFocusKey("/worlds/w/settings")).toBe("/worlds/w/settings");
    expect(getRouteFocusKey("/worlds/w/categories/c/entries/f")).not.toBe(
      getRouteFocusKey("/worlds/w/categories/c/entries/e/map"),
    );
  });

  it("treats every item in a reference section as the section", () => {
    const moves = "/reference/starforged/moves";
    expect(getRouteFocusKey(moves)).toBe(moves);
    expect(getRouteFocusKey(`${moves}/adventure/face_danger`)).toBe(moves);
    expect(getRouteFocusKey("/reference/starforged/oracles/core")).not.toBe(
      moves,
    );
    expect(getRouteFocusKey("/reference/classic/moves/x")).not.toBe(moves);
    expect(getRouteFocusKey("/reference")).toBe("/reference");
  });

  it("keeps other paths as they are", () => {
    expect(getRouteFocusKey("/worlds/create")).toBe("/worlds/create");
    expect(getRouteFocusKey("/worlds/w/garbage")).toBe("/worlds/w/garbage");
  });
});
