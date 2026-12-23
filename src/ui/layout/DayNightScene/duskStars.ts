/**
 * Stars for the dusk sky, in the scene's 1600 by 1000 frame: x, y,
 * radius, opacity. Fewer and dimmer toward the glowing horizon.
 */
interface DuskStar {
  x: number;
  y: number;
  r: number;
  opacity: number;
}

export const duskStars: DuskStar[] = [
  { x: 84, y: 62, r: 1.2, opacity: 0.7 },
  { x: 212, y: 148, r: 0.9, opacity: 0.5 },
  { x: 318, y: 46, r: 1.5, opacity: 0.85 },
  { x: 402, y: 212, r: 0.8, opacity: 0.4 },
  { x: 488, y: 104, r: 1.1, opacity: 0.6 },
  { x: 566, y: 28, r: 0.9, opacity: 0.55 },
  { x: 642, y: 176, r: 1.3, opacity: 0.5 },
  { x: 731, y: 82, r: 0.8, opacity: 0.6 },
  { x: 812, y: 232, r: 0.9, opacity: 0.3 },
  { x: 868, y: 40, r: 1.6, opacity: 0.9 },
  { x: 954, y: 132, r: 0.9, opacity: 0.5 },
  { x: 1038, y: 70, r: 1.1, opacity: 0.65 },
  { x: 1112, y: 196, r: 0.8, opacity: 0.35 },
  { x: 1186, y: 24, r: 1, opacity: 0.6 },
  { x: 1262, y: 118, r: 1.4, opacity: 0.75 },
  { x: 1346, y: 58, r: 0.8, opacity: 0.5 },
  { x: 1418, y: 164, r: 1.2, opacity: 0.55 },
  { x: 1502, y: 92, r: 0.9, opacity: 0.6 },
  { x: 1566, y: 214, r: 0.8, opacity: 0.35 },
  { x: 148, y: 268, r: 0.8, opacity: 0.3 },
  { x: 268, y: 330, r: 0.7, opacity: 0.25 },
  { x: 1214, y: 296, r: 0.8, opacity: 0.25 },
  { x: 1468, y: 318, r: 0.7, opacity: 0.2 },
  { x: 36, y: 186, r: 1, opacity: 0.45 },
  { x: 1004, y: 268, r: 0.7, opacity: 0.25 },
  { x: 540, y: 290, r: 0.7, opacity: 0.2 },
];
