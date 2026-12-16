import { describe, expect, it, vi } from "vitest";

import { STILL_FRAME_CUTOFF, createOnScreenPlanets } from "../onScreenPlanets";

describe("createOnScreenPlanets", () => {
  it("is crowded only while more planets than the cutoff are on screen", () => {
    const planets = createOnScreenPlanets();
    const listener = vi.fn();
    planets.subscribe(listener);
    for (let i = 0; i <= STILL_FRAME_CUTOFF; i++) planets.show(`p${i}`);
    expect(planets.crowded()).toBe(true);
    planets.show("p0");
    planets.hide("p0");
    expect(planets.crowded()).toBe(false);
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
