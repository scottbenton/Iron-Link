import { SCENE_HEIGHT, SCENE_WIDTH } from "./scenePaint";

/**
 * The ground under a line of height: a filled shape from the scene's foot
 * up to `heightAt(x)`, sampled closely enough to read as a curve. Whatever
 * stands on the ground asks the same function where the ground is.
 */
export function groundPath(heightAt: (x: number) => number): string {
  const points: string[] = [];
  for (let x = 0; x <= SCENE_WIDTH; x += 8) {
    points.push(`L${x} ${heightAt(x).toFixed(1)}`);
  }
  return `M0 ${SCENE_HEIGHT}${points.join("")}L${SCENE_WIDTH} ${SCENE_HEIGHT}Z`;
}
