import { HORIZON_Y, SUN } from "./sun";

/** What a part of the pennant is made of, which decides its colour by day. */
export type PennantTone = "iron" | "litEdge" | "cloth" | "clothShade";

interface PennantShape {
  d: string;
  tone: PennantTone;
  /** Shade lying on the shape, such as the shadow of a fold in cloth. */
  shade?: {
    /** The shaded region. It may overrun the shape, which cuts it off. */
    d: string;
    tone: PennantTone;
  };
}

interface PennantShadow {
  d: string;
  /** Where the shadow is darkest, at the pole's foot. */
  from: Point;
  /** Where it has faded away. */
  to: Point;
  /** Its opacity at the foot. */
  strength: number;
}

type Point = [x: number, y: number];

const round = (value: number) => Math.round(value * 10) / 10;

/**
 * The shadow of something standing on the near ground between two points.
 * Its edges run from the point on the horizon under the sun through each
 * end of the foot, so it lies away from the sun and widens toward the
 * reader. It is drawn from above the foot to below the frame, for the scene
 * to clip to the ground.
 */
function castShadow(
  left: Point,
  right: Point,
  length: number,
  strength: number,
): PennantShadow {
  const edge = (foot: Point, y: number) =>
    round(
      SUN.x + ((foot[0] - SUN.x) * (y - HORIZON_Y)) / (foot[1] - HORIZON_Y),
    );
  const top = 770;
  const bottom = 940;
  const from: Point = [(left[0] + right[0]) / 2, (left[1] + right[1]) / 2];
  const away = [from[0] - SUN.x, from[1] - HORIZON_Y];
  const distance = Math.hypot(away[0], away[1]);
  return {
    d: `M${edge(left, top)} ${top} L${edge(right, top)} ${top} L${edge(right, bottom)} ${bottom} L${edge(left, bottom)} ${bottom} Z`,
    from: [round(from[0]), round(from[1])],
    to: [
      round(from[0] + (away[0] / distance) * length),
      round(from[1] + (away[1] / distance) * length),
    ],
    strength,
  };
}

/**
 * A swallow-tailed pennant on a tall pole with a spearhead, flying away
 * from the sun, drawn in the ground's frame. The pole's foot runs below the
 * ground line, which hides it, and its right edge catches the sun.
 *
 * The cloth makes one wave: it runs out from the pole to a crest, falls to
 * a trough at its middle, and runs on level to a notched end. The bottom
 * edge is the top edge moved down and a little outward, so the fold slants.
 * The fall from crest to trough is turned from the sun and lies in shade: a
 * flat band between the line joining the two crests and the line joining
 * the two troughs.
 */
export const pennantShapes: PennantShape[] = [
  { tone: "iron", d: "M846 802 L847 560 L853 560 L854 802 Z" },
  { tone: "litEdge", d: "M851.5 562 L853 562 L854 802 L852 802 Z" },
  { tone: "iron", d: "M850 538 L856 554 L850 563 L844 554 Z" },
  {
    tone: "cloth",
    d: "M847 568 C 830 565, 812 561, 798 561 C 784 561, 778 573, 762 573 C 746 573, 716 569, 686 566 L 712 590 L 686 612 C 716 615, 734 619, 750 619 C 766 619, 772 607, 786 607 C 800 607, 830 611, 847 614 Z",
    shade: {
      tone: "clothShade",
      d: "M800.9 550 L780 630 L747.1 630 L768 550 Z",
    },
  },
];

/** The pole's shadow, from where it meets the near ground. */
export const pennantShadow = castShadow([846, 786.7], [854, 785.4], 175, 0.36);
