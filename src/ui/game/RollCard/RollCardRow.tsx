import { ReactNode } from "react";

import { css } from "styled-system/css";

import { DiceDisplay, DiceDisplayProps } from "../DiceDisplay/DiceDisplay";
import { RollText } from "./getRollSummary";
import { ChallengeRollData } from "./rollTypes";

/**
 * The row takes the room the card leaves it. The card measures itself
 * (`roll-card`): from 32rem a move's dice and outcome sit side by side
 * after the title, and narrower the outcome sits over smaller dice. Where
 * the title and the roll cannot both fit at their narrowest, the roll
 * wraps to a line of its own under the title, at the row's end.
 */
const rowStyles = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  columnGap: "3",
  rowGap: "2",
  flex: "1 1 auto",
  minWidth: 0,
  // A note's editor sets `word-break: break-word`, which lets a word break
  // anywhere and so lets the title squeeze down to a letter.
  wordBreak: "normal",
});

/** A move's outcome over its dice, and after them from 32rem. */
const challengeStyles = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-end",
  gap: "0.5",
  flex: "none",
  marginInlineStart: "auto",
  "@container roll-card (min-width: 32rem)": {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: "3",
  },
});

const outcomeLineStyles = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "1.5",
});

const outcomeStyles = css({
  fontFamily: "heading",
  fontWeight: "bold",
  fontSize: "sm",
  lineHeight: "none",
  textTransform: "uppercase",
  letterSpacing: "label",
  color: "var(--outcome)",
  "@container roll-card (min-width: 32rem)": { lineHeight: "snug" },
});

/** The dice an open card draws, on a card 32rem wide or more. */
const wideDiceStyles = css({
  display: "none",
  "@container roll-card (min-width: 32rem)": { display: "flex" },
});

/** The game log's smaller dice, on a narrower card. */
const narrowDiceStyles = css({
  display: "flex",
  "@container roll-card (min-width: 32rem)": { display: "none" },
});

export interface RollCardRowProps {
  roll: ChallengeRollData;
  /** Who rolled it, the title and what it was rolled with. */
  head: ReactNode;
  /** Match, "Matched negative momentum" and the other chips. */
  chips: ReactNode[];
  text: RollText;
  dice: Pick<
    DiceDisplayProps,
    "challengeDieColors" | "challengeDieNames" | "strings"
  >;
}

/**
 * The row of a note card (a roll in a note): its title, then the
 * roll itself, so the card reads without being opened. Hidden from screen
 * readers, which read the card's summary.
 */
export function RollCardRow(props: RollCardRowProps) {
  const { roll, head, chips, text, dice } = props;
  return (
    <span className={rowStyles} data-roll-card-row="" aria-hidden>
      {head}
      <span className={challengeStyles}>
        <span className={outcomeLineStyles}>
          <span className={outcomeStyles}>{text.outcomes[roll.outcome]}</span>
          {chips}
        </span>
        <span className={wideDiceStyles}>
          <DiceDisplay roll={roll} {...dice} />
        </span>
        <span className={narrowDiceStyles}>
          <DiceDisplay roll={roll} size="sm" {...dice} />
        </span>
      </span>
    </span>
  );
}
