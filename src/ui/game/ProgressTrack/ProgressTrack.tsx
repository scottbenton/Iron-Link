import { CheckCircle } from "@phosphor-icons/react";
import { ElementType, ReactElement, ReactNode, useId } from "react";
import { useTranslation } from "react-i18next";

import { CssProp, withCssProp } from "ui/styles/cssProp";

import { css, cx } from "styled-system/css";

import { useAnnounce } from "../../components/Announcer";
import { Link } from "../../components/Link";
import { LegacyTenBox } from "./LegacyTenBox";
import { ProgressBoxes } from "./ProgressBoxes";
import { TrackCardHeader } from "./TrackCardHeader";
import { TrackCardStepper } from "./TrackCardStepper";
import {
  MAX_TICKS,
  ProgressRank,
  clampLegacyTicks,
  clampTicks,
  getLegacyProgress,
  getProgressValueText,
} from "./progress";
import {
  ProgressTrackStrings,
  getDefaultProgressTrackStrings,
} from "./progressTrackStrings";
import {
  trackCardActionsStyles as actionsStyles,
  trackCardBadgeStyles as badgeStyles,
  trackCardStyles as cardStyles,
  trackCardDotStyles as dotStyles,
  trackCardTitleStyles as titleStyles,
} from "./trackCardStyles";

const boxesRowStyles = css({
  display: "flex",
  alignItems: "center",
  gap: "2",
});

// Up to the boxes' own widest, so a 10 box stands right after them.
const boxesStyles = css({
  flex: "1",
  minWidth: "0",
  maxWidth: "var(--progress-boxes-max-width, 420px)",
});

export interface ProgressTrackProps extends CssProp {
  /** The vow, journey, fight or connection, such as "Recover the Hollow Crown". */
  label: string;
  /** Ticks, 0 to 40. A legacy track counts on to 79; see `legacy`. */
  ticks: number;
  /** Changes the ticks. Without it the track is read-only. */
  onChange?: (ticks: number) => void;
  /** The rank, which sets how much a mark adds. */
  rank?: ProgressRank;
  /** The track's kind, shown before the rank: "Vow", "Journey", "Combat". */
  typeLabel?: string;
  description?: string;
  /** Ticks per mark. Defaults to the rank's (Dangerous marks 8), else 1. */
  step?: number;
  /** A completed track: a Completed badge and no mark buttons. */
  completed?: boolean;
  /**
   * A legacy track (Quests, Bonds, Discoveries): no rank, and a 10 box at
   * its end. The tick that fills the track marks the 10 box and clears the
   * track, and removing progress from 0 undoes both, so its ticks count on
   * past 40: 45 is a marked 10 box and 5 ticks. Experience is kept in its own
   * meter (see XPMeter), not on the track.
   */
  legacy?: boolean;
  /** What each full box earns, shown as "2 XP per box". */
  experiencePerBox?: number;
  /** Extra actions under the boxes, such as a Fulfill Your Vow roll button. */
  actions?: ReactNode;
  /**
   * A control at the top right, such as the track's menu. The minus and
   * plus sit before it.
   */
  headerAction?: ReactNode;
  /**
   * Makes the title a link, such as a connection's to its NPC's entry in
   * Notes. Pass `titleLinkRender` for a router link.
   */
  titleHref?: string;
  /** Renders the title's link as another element: `<RouterLink to={path} />`. */
  titleLinkRender?: ReactElement;
  /**
   * The title's element. A span by default: a track title only looks like a
   * heading (CLAUDE.md).
   */
  titleAs?: ElementType;
  /** No card around it, for use inside another card. */
  plain?: boolean;
  strings?: Partial<ProgressTrackStrings>;
  className?: string;
}

/**
 * A progress track: ten boxes of four ticks under its name and rank. Minus
 * and plus in the header's corner erase and mark progress by the rank's
 * step; the title wraps beside them. Static, so the card is flat (no
 * ledge). Compact enough for a 280px sidebar.
 */
export function ProgressTrack(props: ProgressTrackProps) {
  const {
    label,
    ticks: rawTicks,
    onChange,
    rank,
    typeLabel,
    description,
    step: stepProp,
    completed,
    legacy,
    experiencePerBox,
    actions,
    headerAction,
    titleHref,
    titleLinkRender,
    titleAs: Title = "span",
    plain,
    strings: stringsProp,
    className,
  } = withCssProp(props);

  const { t } = useTranslation();
  const strings = { ...getDefaultProgressTrackStrings(t), ...stringsProp };
  const titleId = useId();
  const announce = useAnnounce();

  const clamp = legacy ? clampLegacyTicks : clampTicks;
  const total = clamp(rawTicks);
  const { tenBox, ticks } = legacy
    ? getLegacyProgress(total)
    : { tenBox: false, ticks: total };
  const step = stepProp ?? (rank && !legacy ? rank.ticks : 1);
  const valueText = getProgressValueText(ticks, strings);
  const editable = !!onChange && !completed;

  const change = (delta: number) => {
    if (!onChange) return;
    const next = clamp(total + delta);
    if (next === total) return;
    onChange(next);
    if (!legacy) {
      announce(strings.updated(label, getProgressValueText(next, strings)));
      return;
    }
    const after = getLegacyProgress(next);
    const text = getProgressValueText(after.ticks, strings);
    if (after.tenBox === tenBox) announce(strings.updated(label, text));
    else if (after.tenBox) announce(strings.filled(label, text));
    else announce(strings.tenBoxCleared(label, text));
  };

  const eyebrow: ReactNode[] = [];
  if (legacy) eyebrow.push(typeLabel ?? strings.legacyLabel);
  else if (typeLabel) eyebrow.push(typeLabel);
  if (rank && !legacy) eyebrow.push(rank.label);
  if (editable && !legacy && rank) eyebrow.push(strings.markDescription(step));
  if (experiencePerBox) {
    eyebrow.push(strings.experiencePerBox(experiencePerBox));
  }

  return (
    <div
      className={cx(cardStyles, className)}
      data-plain={plain || undefined}
      data-complete={completed || undefined}
    >
      <TrackCardHeader
        eyebrow={
          (eyebrow.length > 0 || completed) && (
            <>
              {eyebrow.map((part, index) => (
                <span key={index} className={css({ display: "contents" })}>
                  {index > 0 && (
                    <span className={dotStyles} aria-hidden>
                      ·
                    </span>
                  )}
                  <span>{part}</span>
                </span>
              ))}
              {completed && (
                <span className={badgeStyles}>
                  <CheckCircle weight="fill" aria-hidden />
                  {strings.completedLabel}
                </span>
              )}
            </>
          )
        }
        title={
          <Title id={titleId} className={titleStyles}>
            {titleHref || titleLinkRender ? (
              <Link
                href={titleHref}
                render={titleLinkRender}
                color="inherit"
                underline="hover"
              >
                {label}
              </Link>
            ) : (
              label
            )}
          </Title>
        }
        description={description}
        action={
          (editable || headerAction) && (
            <>
              {editable && (
                <TrackCardStepper
                  minusLabel={strings.eraseLabel(label)}
                  plusLabel={strings.markLabel(label)}
                  minusDisabled={total === 0}
                  plusDisabled={!legacy && total >= MAX_TICKS}
                  onMinus={() => change(-step)}
                  onPlus={() => change(step)}
                />
              )}
              {headerAction}
            </>
          )
        }
      />

      <div className={boxesRowStyles}>
        <div
          role="progressbar"
          aria-labelledby={titleId}
          aria-valuemin={0}
          aria-valuemax={MAX_TICKS}
          aria-valuenow={ticks}
          aria-valuetext={valueText}
          className={boxesStyles}
        >
          <ProgressBoxes ticks={ticks} complete={completed} />
        </div>
        {legacy && (
          <LegacyTenBox
            label={strings.tenBoxLabel(label)}
            checked={tenBox}
            onChange={
              editable
                ? (checked) => change(checked ? MAX_TICKS : -MAX_TICKS)
                : undefined
            }
          />
        )}
      </div>

      {actions && (
        <div className={actionsStyles}>
          <div data-actions="">{actions}</div>
        </div>
      )}
    </div>
  );
}
