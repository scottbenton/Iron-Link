// @vitest-environment node
import { describe, expect, it } from "vitest";

import { compareVersions } from "lib/appVersion.lib";

import { ReleaseNote, getUnseenReleaseNotes } from "../releaseNotes";

const note = (version: string): ReleaseNote => ({
  version,
  title: version,
  paragraphs: [],
});

describe("compareVersions", () => {
  it("compares each part as a number", () => {
    expect(compareVersions("0.2.0", "0.10.0")).toBeLessThan(0);
    expect(compareVersions("1.0", "1.0.0")).toBe(0);
    expect(compareVersions("0.3.1", "0.3.0")).toBeGreaterThan(0);
  });

  it("reads nothing that is not a version", () => {
    expect(compareVersions("beta", "0.3.0")).toBeUndefined();
    expect(compareVersions("0.3.0-rc", "0.3.0")).toBeUndefined();
  });
});

describe("getUnseenReleaseNotes", () => {
  const notes = [note("0.2.0"), note("0.4.0"), note("0.3.0"), note("0.5.0")];

  it("lists releases after the last seen one up to the running one, newest first", () => {
    expect(
      getUnseenReleaseNotes(notes, "0.2.0", "0.4.0").map((n) => n.version),
    ).toEqual(["0.4.0", "0.3.0"]);
  });

  it("lists nothing once the running version is seen, or from a newer one", () => {
    expect(getUnseenReleaseNotes(notes, "0.4.0", "0.4.0")).toEqual([]);
    expect(getUnseenReleaseNotes(notes, "0.5.0", "0.4.0")).toEqual([]);
  });

  it("lists nothing when the last seen version cannot be read", () => {
    expect(getUnseenReleaseNotes(notes, "garbage", "0.4.0")).toEqual([]);
  });
});
