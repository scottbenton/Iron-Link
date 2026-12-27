import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import {
  ArrowsClockwise,
  CaretRight,
  DotsThree,
  Skull,
  Sparkle,
  X,
} from "@phosphor-icons/react";
import { ReactNode, Ref, useRef } from "react";
import { useTranslation } from "react-i18next";

import {
  itemAtOrBefore,
  useKeepFocusOnRemoval,
} from "ui/hooks/useKeepFocusOnRemoval";
import { CssProp, withCssProp } from "ui/styles/cssProp";
import { focusRing } from "ui/styles/focus";

import { css, cx } from "styled-system/css";

import { Button } from "../../components/Button";
import { collapsiblePanelStyles } from "../../components/Collapsible/collapsibleStyles";
import { IconButton } from "../../components/IconButton";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
} from "../../components/Menu";
import { VisuallyHidden } from "../../components/VisuallyHidden";
import { ChallengeDieColors, DiceDisplay } from "../DiceDisplay/DiceDisplay";
import { OracleDice } from "../DiceDisplay/OracleDice";
import { DiceDisplayStrings } from "../DiceDisplay/diceDisplayStrings";
import { RollCardRow } from "./RollCardRow";
import {
  RollTextOverrides,
  getRollContext,
  getRollSummary,
  getRollText,
  getRollTitle,
} from "./getRollSummary";
import {
  RollData,
  RollOutcome,
  getRollCritical,
  isChallengeRoll,
  isRollMatch,
} from "./rollTypes";

const cardRaw = css.raw({
  "--outcome": "{colors.fg.default}",
  position: "relative",
  display: "grid",
  gap: "2",
  minWidth: 0,
  width: "100%",
  // A place that shows cards side by side with other things (the game log)
  // sets its own cap through this variable.
  maxWidth: "var(--roll-card-max-width, 440px)",
  paddingBlock: "3",
  paddingInline: "4",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "border.default",
  borderRadius: "lg",
  background: "bg.surface",
  color: "fg.default",
  textAlign: "start",
  "&[data-outcome=strongHit]": { "--outcome": "{colors.success.fg}" },
  "&[data-outcome=weakHit]": { "--outcome": "{colors.warning.fg}" },
  "&[data-outcome=miss]": { "--outcome": "{colors.danger.fg}" },
  "&[data-cursed]": {
    borderColor:
      "color-mix(in oklab, {colors.cursed.fg} 45%, {colors.border.default})",
  },
  // Sized to what it shows, up to the max width, rather than filling the
  // row: the game log, where cards sit on their author's side like messages.
  "&[data-width=content]": { width: "fit-content" },
  "&[data-elevated]": { boxShadow: "popover" },
  "&[data-elevated]:not([data-cursed])": { borderColor: "border.control" },
  "&[data-variant=compact]": {
    gap: "1.5",
    paddingBlock: "2",
    paddingInline: "3",
    borderRadius: "md",
    background: "bg.muted",
  },
  // The Workbench rises 6px as it fades in; that needs a keyframe the theme
  // does not have yet, so it only fades for now.
  "&[data-animate]": {
    animation: "fadeIn var(--durations-normal) var(--easings-out)",
  },
});

const contentStyles = css({
  display: "grid",
  gap: "2",
  minWidth: 0,
  "[data-variant=compact] &": { gap: "1" },
});

const cardStyles = css(cardRaw);

/**
 * A note card is its header button and a panel, each with the card's
 * padding, so the whole closed card is the button. It is merged with
 * `cardRaw` in one `css()` call, which is what lets its zero padding replace
 * the card's.
 */
const noteCardRaw = css.raw({
  gap: 0,
  paddingBlock: 0,
  paddingInline: 0,
  overflow: "hidden",
});

/**
 * A note card's row, with the card's own padding inside it, so the
 * closed card is as roomy as any other card and, when it is the button,
 * all of it is clickable.
 */
const rowRaw = css.raw({
  display: "flex",
  alignItems: "center",
  gap: "3",
  minWidth: 0,
  width: "100%",
  margin: 0,
  paddingBlock: "3",
  paddingInline: "4",
  _touch: { minHeight: "touch" },
});

/** The row of a card with nothing to open. */
const plainRowStyles = css(rowRaw);

const triggerStyles = css(rowRaw, {
  border: 0,
  background: "transparent",
  color: "inherit",
  font: "inherit",
  textAlign: "start",
  cursor: "pointer",
  WebkitTapHighlightColor: "transparent",
  outline: "none",
  transition: "background-color token(durations.fast) linear",
  _hover: { background: "overlay.hover" },
  _focusVisible: focusRing.inset,
  "& [data-caret]": {
    flex: "none",
    width: "14px",
    height: "14px",
    color: "fg.muted",
    transition: "rotate token(durations.normal) token(easings.out)",
    _reducedMotion: { transition: "none" },
  },
  "&[data-panel-open] [data-caret]": { rotate: "90deg" },
});

/**
 * A note card's title block, who rolled it over the title. It is
 * never narrower than its longest word, so it breaks only between words,
 * and never wider than its own text. The row wraps the roll under it when
 * the block would be narrower than 5rem or its own width, whichever is
 * less, so a title never runs down a thin column beside the roll.
 */
const rowHeadRaw = css.raw({
  display: "grid",
  flex: "1 1 5rem",
  minWidth: "auto",
  maxWidth: "max-content",
  overflowWrap: "break-word",
});

/**
 * The outcome (or an oracle's answer) at the header's end, so a closed card
 * still says how the roll went. It gives way to the body once open.
 */
const peekStyles = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "1.5",
  flex: "0 1 auto",
  minWidth: 0,
  maxWidth: "50%",
  "[data-panel-open] &": { display: "none" },
  "& > [data-peek-text]": {
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
});

const peekOutcomeStyles = css({
  fontFamily: "heading",
  fontWeight: "bold",
  fontSize: "sm",
  lineHeight: "snug",
  textTransform: "uppercase",
  letterSpacing: "label",
  color: "var(--outcome)",
});

const peekResultStyles = css({
  fontSize: "sm",
  fontWeight: "semibold",
  lineHeight: "snug",
  color: "fg.muted",
  "[data-cursed-result] &": { color: "cursed.fg" },
});

const panelBodyStyles = css({
  display: "grid",
  gap: "2",
  minWidth: 0,
  paddingInline: "4",
  paddingBlockStart: 0,
  paddingBlockEnd: "3",
});

/** An opened card's details, under its row. */
const panelDetailsStyles = css({
  minWidth: 0,
  marginInline: "4",
  marginBlockEnd: "3",
  paddingBlockStart: "3",
  borderBlockStartWidth: "1px",
  borderBlockStartStyle: "solid",
  borderColor: "border.subtle",
});

/** Who rolled it, over the title. */
const eyebrowStyles = css({
  display: "block",
  fontFamily: "heading",
  fontWeight: "bold",
  fontSize: "2xs",
  lineHeight: "snug",
  textTransform: "uppercase",
  letterSpacing: "label",
  color: "fg.muted",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

/**
 * The card measures itself. With `details`, the roll and its details sit
 * side by side where there is room for both, and stack where there isn't;
 * a note card's row lays itself out by the card's width too.
 */
const withDetailsStyles = css({
  containerType: "inline-size",
  containerName: "roll-card",
});

const rollAndDetailsStyles = css({
  display: "grid",
  gap: "3",
  minWidth: 0,
  "@container roll-card (min-width: 34rem)": {
    gridTemplateColumns: "minmax(12rem, 18rem) minmax(0, 1fr)",
    alignItems: "start",
    columnGap: "5",
  },
});

const detailsStyles = css({
  minWidth: 0,
  paddingBlockStart: "3",
  borderBlockStartWidth: "1px",
  borderBlockStartStyle: "solid",
  borderColor: "border.subtle",
  "@container roll-card (min-width: 34rem)": {
    paddingBlockStart: 0,
    paddingInlineStart: "5",
    borderBlockStartWidth: 0,
    borderInlineStartWidth: "1px",
    borderInlineStartStyle: "solid",
  },
});

/** What was rolled: "Face Danger · Edge". Quieter than the outcome. */
const headRaw = css.raw({
  minWidth: 0,
  margin: 0,
  fontFamily: "heading",
  fontWeight: "bold",
  fontSize: "md",
  lineHeight: "snug",
  color: "fg.default",
  overflowWrap: "anywhere",
  // Room for the dismiss button laid over the top right corner.
  "[data-dismissable] &": { paddingInlineEnd: "8" },
  "[data-variant=compact] &": { fontSize: "sm" },
});

const headStyles = css(headRaw);

const rowHeadStyles = css(headRaw, rowHeadRaw);

const contextStyles = css({
  color: "fg.muted",
  fontWeight: "medium",
  "&::before": {
    content: '"·"',
    marginInline: "1.5",
    color: "fg.subtle",
  },
  // In a note card's row what it was rolled with moves whole to the next
  // line when it does not fit beside the title, and wraps inside itself,
  // in balanced lines, only when it alone is wider than the line. Its dot
  // is drawn in the gap before it (`titleLineStyles`), so when it starts a
  // line the dot falls before the line's start and is clipped.
  "[data-roll-card-row] &": {
    position: "relative",
    maxWidth: "100%",
    textWrap: "balance",
    "&::before": {
      position: "absolute",
      insetInlineEnd: "100%",
      width: "var(--roll-card-dot-gap)",
      marginInline: 0,
      textAlign: "center",
    },
  },
});

/**
 * The title and its stat or category. In a note card's row they are two
 * items of a wrapping row, the gap between them as wide as the dot and its
 * margins, so they keep the spacing they have outside a note. Flex gaps
 * fall only between items on one line, and the row clips across only, so
 * a stat's or category's dot that falls before the line's start is hidden
 * while nothing above or below is cut.
 */
const titleLineStyles = css({
  "[data-roll-card-row] &": {
    // The dot is about 0.21em wide in the heading font.
    "--roll-card-dot-gap": "calc(token(spacing.1.5) * 2 + 0.21em)",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "baseline",
    columnGap: "var(--roll-card-dot-gap)",
    overflowX: "clip",
    overflowY: "visible",
  },
});

/**
 * The title itself. In a note card's row it wraps in balanced lines,
 * whether or not anything sits beside it, which evens its lines out.
 * Browsers without `text-wrap: balance`, such as Safari before 17.5, wrap
 * it as any other text.
 */
const titleStyles = css({
  "[data-roll-card-row] &": { textWrap: "balance" },
});

const outcomeRowStyles = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  columnGap: "2",
  rowGap: "1",
  minWidth: 0,
});

/** The outcome is the card's loudest element: big, bold, in its colour. */
const outcomeStyles = css({
  fontFamily: "heading",
  fontWeight: "bold",
  fontSize: "xl",
  lineHeight: "none",
  textTransform: "uppercase",
  // Half the label spacing: at this size and weight the label's 0.06em
  // pulls the letters apart.
  letterSpacing: "0.03em",
  color: "var(--outcome)",
  whiteSpace: "nowrap",
  "[data-variant=compact] &": { fontSize: "lg" },
});

const chipStyles = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "1",
  paddingInline: "1.5",
  paddingBlock: "0.5",
  borderRadius: "full",
  fontFamily: "heading",
  fontWeight: "bold",
  fontSize: "2xs",
  lineHeight: "snug",
  textTransform: "uppercase",
  letterSpacing: "label",
  background: "bg.emphasized",
  color: "fg.muted",
  whiteSpace: "nowrap",
  verticalAlign: "middle",
  "& svg": { width: "1.2em", height: "1.2em" },
  "&[data-tone=match]": { background: "accent.soft", color: "accent.fg" },
  "&[data-tone=high]": { background: "success.soft", color: "success.fg" },
  "&[data-tone=low]": { background: "danger.soft", color: "danger.fg" },
  "&[data-tone=danger]": { background: "danger.soft", color: "danger.fg" },
  "&[data-tone=cursed]": { background: "cursed.soft", color: "cursed.fg" },
});

const resultStyles = css({
  margin: 0,
  minWidth: 0,
  fontSize: "md",
  fontWeight: "semibold",
  lineHeight: "snug",
  color: "fg.default",
  overflowWrap: "anywhere",
  "[data-variant=compact] &": { fontSize: "sm" },
  "[data-cursed-result] &": { color: "cursed.fg" },
  // The inline d100 sits after the text, with the gap of a word or two.
  "& > [aria-hidden]": { marginInlineStart: "2" },
});

const partsStyles = css({
  display: "grid",
  gridTemplateColumns: "auto minmax(0, 1fr)",
  alignItems: "baseline",
  columnGap: "3",
  rowGap: "1",
  margin: 0,
  "& dt": {
    fontFamily: "heading",
    fontWeight: "bold",
    fontSize: "xs",
    textTransform: "uppercase",
    letterSpacing: "label",
    color: "fg.muted",
  },
  "& dd": { margin: 0 },
});

const cursedStyles = css({
  display: "flex",
  alignItems: "flex-start",
  gap: "1.5",
  margin: 0,
  fontSize: "sm",
  lineHeight: "snug",
  color: "cursed.fg",
  "& svg": {
    flex: "none",
    width: "1.1em",
    height: "1.1em",
    marginTop: "0.15em",
  },
});

/**
 * The summary covers the card in transparent 1px text, so touching anywhere
 * on it reads the whole roll (VoiceOver's touch exploration too) while the
 * dice, icons and numbers stay hidden.
 */
const summaryStyles = css({
  position: "absolute",
  inset: 0,
  overflow: "hidden",
  color: "transparent",
  forcedColorAdjust: "none",
  fontSize: "1px",
  lineHeight: "1",
  userSelect: "none",
});

const dismissStyles = css({
  display: "flex",
  position: "absolute",
  top: "1.5",
  right: "1.5",
  zIndex: 1,
  "[data-variant=compact] &": { top: "1", right: "1" },
});

const actionsStyles = css({
  position: "relative",
  zIndex: 1,
  display: "flex",
  flexWrap: "wrap",
  gap: "1",
  marginInlineStart: "-2",
  "&:empty": { display: "none" },
});

export interface RollCardAction {
  /** A stable key. */
  id: string;
  /** The button's label, such as "Reroll", "Burn Momentum" or "Copy". */
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  /**
   * Puts the action in the card's ⋯ menu instead of the row, for the
   * rarer ones (Reroll, Delete), so the row keeps the one or two people
   * reach for.
   */
  inMenu?: boolean;
  /** `danger` for a destructive action such as Delete. */
  tone?: "default" | "danger";
}

/**
 * How much of the dice a card draws: `dice` draws them bare, `captions`
 * also names each die (and the challenge dice by `challengeDieNames`).
 */
export type RollCardDiceDetail = "dice" | "captions";

export interface RollCardProps extends Omit<CssProp, "width"> {
  roll: RollData;
  /**
   * Shows a named Dismiss button. A roll card dismisses only through it,
   * never a tap on the card. Inside a toast pass the toast's `dismiss`.
   */
  onDismiss?: () => void;
  /** The dismiss button's name, "Dismiss Face Danger" by default. */
  dismissLabel?: string;
  dismissButtonRef?: Ref<HTMLElement>;
  /**
   * Buttons under the roll: Reroll, Burn Momentum, Copy. Full cards show
   * them with labels; compact cards show icon buttons when there is an icon.
   * Actions marked `inMenu` go in a ⋯ menu at the end of the row.
   */
  actions?: RollCardAction[];
  /** The ⋯ menu's name, "More actions for Face Danger" by default. */
  moreActionsLabel?: string;
  /**
   * `compact` for the game log: smaller type and dice, and an oracle's roll
   * sits inline after its result.
   *
   * `note` for a roll kept among other content, a note. A move's card is
   * one row that shows its dice and outcome. On a card 32rem wide or more
   * they sit beside the title; narrower, the outcome sits over smaller
   * dice. Wherever the title and the roll cannot both fit at their
   * narrowest, the roll wraps under the title. With `details` the row is a
   * button that opens the card to them; without, there is nothing to open.
   * Any other roll's title is a button that opens and closes the card, and
   * closed, it still shows the oracle's answer. Not for cards with
   * `onDismiss`.
   */
  variant?: "default" | "compact" | "note";
  /** How much of the dice to draw. `dice` by default. */
  diceDetail?: RollCardDiceDetail;
  /**
   * Colours the challenge dice in place of the status colours, such as
   * Sundered Isles' cinder and wraith. See `DiceDisplay`.
   */
  challengeDieColors?: ChallengeDieColors;
  /** Names the challenge dice in captions, such as Cinder and Wraith. */
  challengeDieNames?: [string, string];
  /**
   * `fill` (the default) takes the row's width up to 440px; `content` sizes
   * the card to what it shows, for the game log. Either way the cap can be
   * changed with the `--roll-card-max-width` custom property.
   */
  width?: "fill" | "content";
  /** A floating shadow, for a toast. */
  elevated?: boolean;
  /** Rises in on mount (a roll result appearing on the page). */
  animateIn?: boolean;
  /** Read before the summary, such as who rolled it and when. */
  summaryPrefix?: string;
  /** Translated words for the card and its summary. */
  text?: RollTextOverrides;
  /**
   * A small label over the title, such as who rolled it. Pass the same
   * words in `summaryPrefix` so screen readers hear them too.
   */
  eyebrow?: string;
  /**
   * More about the roll, such as the move's outcome text. It sits beside
   * the roll where the card is wide enough for both, and under it where it
   * isn't. Readable by screen readers, unlike the card's drawn parts.
   */
  details?: ReactNode;
  /** Whether a note card starts open. Closed by default. */
  defaultOpen?: boolean;
  diceStrings?: Partial<DiceDisplayStrings>;
  /**
   * Adds a "One on the action die" chip when the die shows a 1. Off by
   * default: the d6's red ring already marks a 1, and Datasworn doesn't say
   * when one matters, so set this only when the app knows (an asset of the
   * character's that cares about it).
   */
  oneOnActionDieMatters?: boolean;
  /** "One on the action die" */
  oneOnActionDieLabel?: string;
  /** "Matched negative momentum" */
  cancelledLabel?: string;
  className?: string;
}

/**
 * One roll. For action and progress rolls the outcome (Strong Hit, Weak Hit
 * or Miss) is the loudest thing on the card, with a match flagged beside it
 * in green (strong hit with a match) or red (miss with a match). Oracle and
 * clock rolls lead with their result, and Sundered Isles' curse is marked.
 * Screen readers read one summary (`getRollSummary`) laid over the card in
 * place of its parts. Works on the page, in the game log (`compact`) and
 * inside a toast (`elevated`, with the toast's dismiss as `onDismiss`).
 */
export function RollCard(props: RollCardProps) {
  const { t } = useTranslation();
  const {
    roll,
    onDismiss,
    dismissLabel,
    dismissButtonRef,
    actions,
    moreActionsLabel,
    variant = "default",
    diceDetail = "dice",
    challengeDieColors,
    challengeDieNames,
    width = "fill",
    elevated,
    animateIn,
    summaryPrefix,
    text: textProp,
    eyebrow,
    details,
    defaultOpen = false,
    diceStrings,
    oneOnActionDieMatters,
    oneOnActionDieLabel = t(
      "ui.roll-card.one-on-action-die",
      "One on the action die",
    ),
    cancelledLabel = t("ui.roll-card.cancelled", "Matched negative momentum"),
    className,
  } = withCssProp(props);

  const text = getRollText(t, textProp);
  const title = getRollTitle(roll);
  const context = getRollContext(roll);
  const summary = getRollSummary(roll, t, {
    text: textProp,
    prefix: summaryPrefix,
  });
  const compact = variant === "compact";
  const rowActions = actions?.filter((action) => !action.inMenu) ?? [];
  const menuActions = actions?.filter((action) => action.inMenu) ?? [];

  // A row action that goes once used (Burn Momentum) takes focus with it.
  // Focus then moves to the action that took its place, or the one before
  // it, the ⋯ menu or the card's Dismiss, rather than falling to the page.
  const cardRef = useRef<HTMLDivElement>(null);
  const trackActionFocus = useKeepFocusOnRemoval({
    locate: (target) => {
      const key = target.getAttribute("data-roll-card-action");
      if (!key) return null;
      return {
        key,
        index: rowActions.findIndex((action) => action.id === key),
      };
    },
    getReplacement: ({ index }) => {
      const buttons = Array.from(
        cardRef.current?.querySelectorAll<HTMLElement>(
          "[data-roll-card-actions] button, [data-roll-card-dismiss] button",
        ) ?? [],
      );
      return itemAtOrBefore(buttons, index);
    },
  });
  const actionName = (action: RollCardAction) =>
    t("ui.roll-card.action-name", "{{action}} {{title}}", {
      action: action.label,
      title,
    });

  const critical = getRollCritical(roll);
  const chips: ReactNode[] = [];
  if (isRollMatch(roll)) {
    chips.push(
      <span key="match" className={chipStyles} data-tone={critical ?? "match"}>
        <Sparkle weight="fill" />
        {text.match}
      </span>,
    );
  }
  if (roll.kind === "action") {
    if (roll.rerolled) {
      chips.push(
        <span key="rerolled" className={chipStyles}>
          <ArrowsClockwise weight="bold" />
          {text.rerolled}
        </span>,
      );
    }
    if (oneOnActionDieMatters && roll.actionDie === 1 && !roll.momentumBurned) {
      chips.push(
        <span key="one" className={chipStyles}>
          {oneOnActionDieLabel}
        </span>,
      );
    }
    if (roll.negativeMomentumCancelled) {
      chips.push(
        <span key="cancelled" className={chipStyles} data-tone="danger">
          {cancelledLabel}
        </span>,
      );
    }
  }
  if (roll.kind === "oracle" && roll.cursed) {
    chips.push(
      <span key="cursed" className={chipStyles} data-tone="cursed">
        <Skull weight="fill" />
        {text.cursed}
      </span>,
    );
  }

  const dice = (
    <DiceDisplay
      roll={roll}
      size={compact ? "sm" : "md"}
      captions={diceDetail === "captions"}
      challengeDieColors={challengeDieColors}
      challengeDieNames={challengeDieNames}
      strings={diceStrings}
    />
  );

  let body: ReactNode;
  if (isChallengeRoll(roll)) {
    body = (
      <>
        <div className={outcomeRowStyles}>
          <span className={outcomeStyles}>{text.outcomes[roll.outcome]}</span>
          {chips}
        </div>
        {dice}
      </>
    );
  } else {
    const result = roll.result;
    body = (
      <>
        {typeof result === "string" ? (
          <p className={resultStyles}>
            {result}
            {compact && <OracleDice roll={roll} />}
          </p>
        ) : (
          <dl className={partsStyles}>
            {result.map((part, index) => (
              <div key={index} className={css({ display: "contents" })}>
                <dt>{part.label}</dt>
                <dd className={resultStyles}>
                  {part.text}
                  {compact && (
                    <OracleDice
                      roll={roll}
                      part={index}
                      hideCursedDie={index < result.length - 1}
                    />
                  )}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {chips.length > 0 && <div className={outcomeRowStyles}>{chips}</div>}
        {roll.kind === "oracle" && roll.cursedResult && (
          <p className={cursedStyles}>
            <Skull weight="fill" />
            <span>{text.cursedDieAdds(roll.cursedResult)}</span>
          </p>
        )}
        {!compact && dice}
      </>
    );
  }

  const cursed = roll.kind === "oracle" && (roll.cursed || !!roll.cursedResult);

  const cardData = {
    "data-outcome": isChallengeRoll(roll) ? roll.outcome : undefined,
    "data-variant": variant,
    "data-width": width,
    "data-elevated": elevated || undefined,
    "data-animate": animateIn || undefined,
    "data-dismissable": onDismiss ? "" : undefined,
    "data-cursed": cursed || undefined,
    "data-cursed-result": (roll.kind === "oracle" && roll.cursed) || undefined,
  };

  const head = (
    <>
      {eyebrow && <span className={eyebrowStyles}>{eyebrow}</span>}
      <span className={titleLineStyles}>
        <span className={titleStyles}>{title}</span>
        {context && <span className={contextStyles}>{context}</span>}
      </span>
    </>
  );

  const content = (
    <div className={contentStyles} aria-hidden>
      {variant !== "note" && <p className={headStyles}>{head}</p>}
      {body}
    </div>
  );

  const contentAndDetails =
    details != null ? (
      <div className={rollAndDetailsStyles}>
        {content}
        <div className={detailsStyles}>{details}</div>
      </div>
    ) : (
      content
    );

  // Each row action names the roll ("Copy Face Danger"), since a log holds
  // many cards with the same buttons.
  const actionRow = actions && actions.length > 0 && (
    <div className={actionsStyles} data-roll-card-actions="">
      {rowActions.map((action) =>
        compact && action.icon ? (
          <IconButton
            key={action.id}
            label={action.label}
            aria-label={actionName(action)}
            data-roll-card-action={action.id}
            size="sm"
            disabled={action.disabled}
            onClick={action.onClick}
          >
            {action.icon}
          </IconButton>
        ) : (
          <Button
            key={action.id}
            aria-label={actionName(action)}
            data-roll-card-action={action.id}
            size="sm"
            variant="ghost"
            startIcon={action.icon}
            disabled={action.disabled}
            onClick={action.onClick}
          >
            {action.label}
          </Button>
        ),
      )}
      {menuActions.length > 0 && (
        <Menu>
          <MenuTrigger
            render={
              <IconButton
                label={
                  moreActionsLabel ??
                  t("ui.roll-card.more-actions", "More actions for {{title}}", {
                    title,
                  })
                }
                size="sm"
              >
                <DotsThree weight="bold" />
              </IconButton>
            }
          />
          <MenuContent align="start">
            {menuActions.map((action) => (
              <MenuItem
                key={action.id}
                icon={action.icon}
                tone={action.tone}
                disabled={action.disabled}
                onClick={action.onClick}
              >
                {action.label}
              </MenuItem>
            ))}
          </MenuContent>
        </Menu>
      )}
    </div>
  );

  if (variant === "note" && isChallengeRoll(roll)) {
    const noteCardClassName = cx(
      css(cardRaw, noteCardRaw),
      withDetailsStyles,
      className,
    );
    const row = (
      <RollCardRow
        roll={roll}
        head={<span className={rowHeadStyles}>{head}</span>}
        chips={chips}
        text={text}
        dice={{ challengeDieColors, challengeDieNames, strings: diceStrings }}
      />
    );
    if (details == null) {
      return (
        <div className={noteCardClassName} {...cardData}>
          <div className={plainRowStyles}>{row}</div>
          <div className={summaryStyles}>{summary}</div>
        </div>
      );
    }
    return (
      <BaseCollapsible.Root
        defaultOpen={defaultOpen}
        className={noteCardClassName}
        {...cardData}
      >
        <BaseCollapsible.Trigger className={triggerStyles}>
          <CaretRight data-caret="" weight="bold" aria-hidden />
          {row}
          <VisuallyHidden>{summary}</VisuallyHidden>
        </BaseCollapsible.Trigger>
        <BaseCollapsible.Panel className={collapsiblePanelStyles}>
          <div className={panelDetailsStyles}>{details}</div>
        </BaseCollapsible.Panel>
      </BaseCollapsible.Root>
    );
  }

  if (variant === "note") {
    return (
      <BaseCollapsible.Root
        ref={cardRef}
        onFocus={trackActionFocus}
        defaultOpen={defaultOpen}
        className={cx(
          css(cardRaw, noteCardRaw),
          details != null && withDetailsStyles,
          className,
        )}
        {...cardData}
      >
        <BaseCollapsible.Trigger className={triggerStyles}>
          <CaretRight data-caret="" weight="bold" aria-hidden />
          <span className={rowHeadStyles} aria-hidden>
            {head}
          </span>
          <span className={peekStyles} aria-hidden>
            {getRollPeek(roll, text.outcomes)}
          </span>
          <VisuallyHidden>{summary}</VisuallyHidden>
        </BaseCollapsible.Trigger>
        <BaseCollapsible.Panel className={collapsiblePanelStyles}>
          <div className={panelBodyStyles}>
            {contentAndDetails}
            {actionRow}
          </div>
        </BaseCollapsible.Panel>
      </BaseCollapsible.Root>
    );
  }

  return (
    <div
      ref={cardRef}
      onFocus={trackActionFocus}
      className={cx(
        cardStyles,
        details != null && withDetailsStyles,
        className,
      )}
      {...cardData}
    >
      {contentAndDetails}

      <div className={summaryStyles}>{summary}</div>

      {actionRow}

      {onDismiss && (
        <span className={dismissStyles} data-roll-card-dismiss="">
          <IconButton
            ref={dismissButtonRef}
            label={
              dismissLabel ??
              t("ui.roll-card.dismiss", "Dismiss {{title}}", { title })
            }
            size="sm"
            onClick={onDismiss}
          >
            <X weight="bold" />
          </IconButton>
        </span>
      )}
    </div>
  );
}

/** What a closed card shows at its header's end. */
function getRollPeek(roll: RollData, outcomes: Record<RollOutcome, string>) {
  if (isChallengeRoll(roll)) {
    return (
      <>
        {roll.kind === "action" && roll.rerolled && (
          <ArrowsClockwise weight="bold" />
        )}
        {isRollMatch(roll) && <Sparkle weight="fill" />}
        <span className={peekOutcomeStyles} data-peek-text="">
          {outcomes[roll.outcome]}
        </span>
      </>
    );
  }
  const result =
    typeof roll.result === "string"
      ? roll.result
      : roll.result.map((part) => part.text).join(" · ");
  return (
    <>
      {roll.kind === "oracle" && roll.cursed && <Skull weight="fill" />}
      <span className={peekResultStyles} data-peek-text="">
        {result}
      </span>
    </>
  );
}
