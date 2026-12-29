import { Skull } from "@phosphor-icons/react";
import { ReactNode, useRef } from "react";

import { css } from "styled-system/css";

import { DiceDisplay, DiceDisplayProps } from "../DiceDisplay/DiceDisplay";
import { RollText } from "./getRollSummary";
import { RollData, isChallengeRoll } from "./rollTypes";
import { useFitToLines } from "./useFitToLines";

/**
 * The row takes the room the card leaves it. The card measures itself
 * (`roll-card`): from 32rem a move's dice and outcome sit side by side
 * after the title, and narrower the outcome sits over smaller dice. An
 * oracle's category takes a line of its own under the title below 32rem.
 * Where the title and the roll cannot both fit at their narrowest, the
 * roll wraps to a line of its own under the title, at the row's end.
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
  // anywhere and so lets the title and result squeeze down to a letter.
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

/**
 * An oracle's or clock's roll and result, against the row's end. It takes
 * what the title leaves, and is never narrower than the roll and the
 * result's minimum, unless the row itself is. Its basis is the title's
 * less the gap, so the two split the row's room evenly.
 */
const percentileStyles = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  gap: "3",
  flex: "1 1 calc(5rem - token(spacing.3))",
  maxWidth: "100%",
});

const percentileDiceStyles = css({ display: "flex", flex: "none" });

/**
 * At least 10rem wide, or as wide as the whole result if that is less, so
 * a long result keeps to about three lines. Its text breaks only between
 * words, apart from a word wider than the box.
 */
const resultStyles = css({
  display: "grid",
  gap: "1",
  flex: "1 1 auto",
  width: "10rem",
  maxWidth: "max-content",
  fontSize: "sm",
  fontWeight: "semibold",
  lineHeight: "snug",
  color: "fg.default",
  overflowWrap: "break-word",
  "[data-cursed-result] &": { color: "cursed.fg" },
});

/**
 * Left-aligned, in balanced lines when it wraps, which evens its lines out
 * (Safari before 17.5 wraps it as any other text), and narrowed to its
 * longest line (`useFitToLines`) so it ends flush with the card.
 */
const resultTextStyles = css({ display: "block", textWrap: "balance" });

const cursedLineStyles = css({ color: "cursed.fg" });

export interface RollCardRowProps {
  roll: RollData;
  /** Who rolled it, the title and what it was rolled with. */
  head: ReactNode;
  /** Match, "Matched negative momentum", Cursed and the other chips. */
  chips: ReactNode[];
  text: RollText;
  dice: Pick<
    DiceDisplayProps,
    "challengeDieColors" | "challengeDieNames" | "strings"
  >;
}

/**
 * The row of a note card (a roll in a note): its title, then the
 * roll itself, so the card reads without being opened. A move shows its
 * dice and outcome; an oracle or clock its roll and its whole result.
 * Hidden from screen readers, which read the card's summary.
 */
export function RollCardRow(props: RollCardRowProps) {
  const { roll, head, chips, text, dice } = props;
  const rowRef = useRef<HTMLSpanElement>(null);
  const resultRef = useRef<HTMLSpanElement>(null);
  const result = isChallengeRoll(roll)
    ? undefined
    : typeof roll.result === "string"
      ? roll.result
      : roll.result.map((part) => part.text).join(" · ");
  useFitToLines(resultRef, rowRef, result);

  return (
    <span
      ref={rowRef}
      className={rowStyles}
      data-roll-card-row=""
      data-percentile={isChallengeRoll(roll) ? undefined : ""}
      aria-hidden
    >
      {head}
      {isChallengeRoll(roll) ? (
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
      ) : (
        <span className={percentileStyles}>
          <span className={percentileDiceStyles}>
            <DiceDisplay roll={roll} {...dice} />
          </span>
          <span className={resultStyles}>
            <span ref={resultRef} className={resultTextStyles}>
              {roll.kind === "oracle" && roll.cursed && (
                <>
                  <Skull weight="fill" />{" "}
                </>
              )}
              {result}
            </span>
            {chips.length > 0 && (
              <span className={outcomeLineStyles}>{chips}</span>
            )}
            {roll.kind === "oracle" && roll.cursedResult && (
              <span className={cursedLineStyles}>
                {text.cursedDieAdds(roll.cursedResult)}
              </span>
            )}
          </span>
        </span>
      )}
    </span>
  );
}
