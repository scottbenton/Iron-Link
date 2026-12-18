import { CSSProperties } from "react";
import { useTranslation } from "react-i18next";

import { CssProp, withCssProp } from "ui/styles/cssProp";

import { css, cx } from "styled-system/css";

import { DieRollResult } from "../DieFace";
import { StatCard } from "./StatCard";

/**
 * The container the grid measures. Its width comes from its parent, so in a
 * flex row give it a width or `flex: 1`.
 */
const containerStyles = css({
  containerType: "inline-size",
  containerName: "stat-grid",
  // Wide rooms stop growing the cards at 84px each.
  maxWidth:
    "calc(var(--stat-count, 5) * var(--stat-max-width, 84px) + (var(--stat-count, 5) - 1) * var(--stat-gap, 6px))",
});

/*
 * Columns by count and width. A row of n cards needs n * 60px plus 6px gaps
 * (66n - 6). Narrower than that, the cards wrap into rows that differ by at
 * most one, never leaving one card alone: 4 as 2 + 2, 5 as 3 + 2, 6 as
 * 3 + 3, 7 as 4 + 3, 8 as 4 + 4. Queries cannot read custom properties, so
 * the widths are written out for the 60px minimum and 6px gap, and the
 * ranges never overlap, so their order in the stylesheet does not matter.
 *
 *   width      | 2 | 3 | 4 | 5     | 6     | 7, 8
 *   < 126      | 1 | 1 | 1 | 1     | 1     | 1
 *   126 to 191 | 2 | 1 | 2 | 2 (*) | 2     | 2
 *   192 to 257 | 2 | 3 | 2 | 3     | 3     | 2
 *   258 to 323 | 2 | 3 | 4 | 3     | 3     | 4
 *   324 to 389 |   |   |   | 5     | 3     | 4
 *   390 to 521 |   |   |   |       | 6     | 4 (7 is one row from 456)
 *
 * (*) Below 192px five cards go 2 + 2 + 1; no column count avoids a lone
 * card there short of one column. No sidebar is that narrow.
 *
 * The compact variant's cards start at 58px (64n - 6 for a row of n), and
 * its short row is centred. A grid cannot centre a part-filled row, so it
 * lays the cards out in a wrapping flex row, each a full row's column wide.
 * Its own table sets `--stat-compact-columns`, which the one above never
 * touches, so neither overrides the other:
 *
 *   width      | 2 | 3 | 4 | 5     | 6     | 7, 8
 *   < 122      | 1 | 1 | 1 | 1     | 1     | 1
 *   122 to 185 | 2 | 1 | 2 | 2 (*) | 2     | 2 (**)
 *   186 to 249 | 2 | 3 | 2 | 3     | 3     | 2 (**)
 *   250 to 313 | 2 | 3 | 4 | 3     | 3     | 4
 *   314 to 377 |   |   |   | 5     | 3     | 4
 *   378 to 505 |   |   |   |       | 6     | 4 (7 is one row from 442)
 *
 * (**) Seven cards go 2 + 2 + 2 + 1 here, as they do below 258px in the
 * table above: short of one column, no column count avoids a lone card.
 */
const gridStyles = css({
  "--stat-gap": "6px",
  display: "grid",
  // Any other count: as many columns as fit at the cards' minimum width.
  gridTemplateColumns:
    "repeat(auto-fit, minmax(var(--stat-min-width, 60px), 1fr))",
  gap: "var(--stat-gap)",
  // 2 to 8 cards: one row while it fits, else the even rows above. The
  // count is `--stat-count`; the queries set `--stat-columns`, and the
  // `columns` prop sets it inline.
  "&[data-count], &[data-columns]": {
    gridTemplateColumns:
      "repeat(var(--stat-columns, var(--stat-count)), minmax(var(--stat-min-width, 60px), 1fr))",
  },
  "@container stat-grid (max-width: 125.98px)": {
    "&[data-count]": { "--stat-columns": "1" },
  },
  "@container stat-grid (min-width: 126px) and (max-width: 191.98px)": {
    "&[data-count='3']": { "--stat-columns": "1" },
    "&:is([data-count='4'], [data-count='5'], [data-count='6'], [data-count='7'], [data-count='8'])":
      { "--stat-columns": "2" },
  },
  "@container stat-grid (min-width: 192px) and (max-width: 257.98px)": {
    "&:is([data-count='4'], [data-count='7'], [data-count='8'])": {
      "--stat-columns": "2",
    },
    "&:is([data-count='5'], [data-count='6'])": { "--stat-columns": "3" },
  },
  "@container stat-grid (min-width: 258px) and (max-width: 323.98px)": {
    "&:is([data-count='5'], [data-count='6'])": { "--stat-columns": "3" },
    "&:is([data-count='7'], [data-count='8'])": { "--stat-columns": "4" },
  },
  "@container stat-grid (min-width: 324px) and (max-width: 389.98px)": {
    "&[data-count='6']": { "--stat-columns": "3" },
    "&:is([data-count='7'], [data-count='8'])": { "--stat-columns": "4" },
  },
  "@container stat-grid (min-width: 390px) and (max-width: 455.98px)": {
    "&:is([data-count='7'], [data-count='8'])": { "--stat-columns": "4" },
  },
  "@container stat-grid (min-width: 456px) and (max-width: 521.98px)": {
    "&[data-count='8']": { "--stat-columns": "4" },
  },
  "&[data-variant=compact]": { "--stat-min-width": "58px" },
  // Other counts keep the grid's auto-fit columns, at 58px.
  "&[data-variant=compact]:is([data-count], [data-columns])": {
    "--stat-compact-cols": "var(--stat-compact-columns, var(--stat-count))",
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    "& > li": {
      flex: "0 0 calc((100% - (var(--stat-compact-cols) - 1) * var(--stat-gap)) / var(--stat-compact-cols))",
    },
  },
  "@container stat-grid (max-width: 121.98px)": {
    "&[data-variant=compact][data-count]": { "--stat-compact-columns": "1" },
  },
  "@container stat-grid (min-width: 122px) and (max-width: 185.98px)": {
    "&[data-variant=compact][data-count='3']": {
      "--stat-compact-columns": "1",
    },
    "&[data-variant=compact]:is([data-count='4'], [data-count='5'], [data-count='6'], [data-count='7'], [data-count='8'])":
      { "--stat-compact-columns": "2" },
  },
  "@container stat-grid (min-width: 186px) and (max-width: 249.98px)": {
    "&[data-variant=compact]:is([data-count='4'], [data-count='7'], [data-count='8'])":
      { "--stat-compact-columns": "2" },
    "&[data-variant=compact]:is([data-count='5'], [data-count='6'])": {
      "--stat-compact-columns": "3",
    },
  },
  "@container stat-grid (min-width: 250px) and (max-width: 313.98px)": {
    "&[data-variant=compact]:is([data-count='5'], [data-count='6'])": {
      "--stat-compact-columns": "3",
    },
    "&[data-variant=compact]:is([data-count='7'], [data-count='8'])": {
      "--stat-compact-columns": "4",
    },
  },
  "@container stat-grid (min-width: 314px) and (max-width: 377.98px)": {
    "&[data-variant=compact][data-count='6']": {
      "--stat-compact-columns": "3",
    },
    "&[data-variant=compact]:is([data-count='7'], [data-count='8'])": {
      "--stat-compact-columns": "4",
    },
  },
  "@container stat-grid (min-width: 378px) and (max-width: 441.98px)": {
    "&[data-variant=compact]:is([data-count='7'], [data-count='8'])": {
      "--stat-compact-columns": "4",
    },
  },
  "@container stat-grid (min-width: 442px) and (max-width: 505.98px)": {
    "&[data-variant=compact][data-count='8']": {
      "--stat-compact-columns": "4",
    },
  },
  margin: 0,
  padding: 0,
  listStyle: "none",
});

const itemStyles = css({ display: "grid", minWidth: 0 });

export interface StatGridStat {
  /** A stable key, such as the Datasworn stat key ("edge"). */
  key: string;
  name: string;
  value: number;
}

export interface StatGridProps extends CssProp {
  stats: StatGridStat[];
  /**
   * Rolls a stat. Return the action die (1 to 6) and the card's die lands
   * on it. Without it every card is a static readout.
   */
  onRoll?: (stat: StatGridStat) => DieRollResult;
  /** Adds for the next roll, badged on every card. */
  adds?: number;
  /** Shows the cards but blocks rolling, such as while a roll is saving. */
  disabled?: boolean;
  /** Names the list for screen readers, "Stats" by default. */
  label?: string;
  /**
   * Fixes the column count. By default the cards keep to one row while it
   * fits, then wrap into even rows (5 as 3 + 2, 4 as 2 + 2, 6 as 3 + 3),
   * chosen from the grid's own width, never the window's.
   */
  columns?: number;
  /**
   * `compact`: cards from 58px, so five share a row from 314px, and a short
   * row centred under the full one.
   */
  variant?: "default" | "compact";
  rollLabel?: string;
  className?: string;
}

/**
 * The five stats (Edge, Heart, Iron, Shadow, Wits) in a row of cards, 60px to
 * 84px wide with 6px between them. Too narrow for all five at 60px (under
 * 324px), the row wraps as 3 + 2, never 4 + 1; four stats wrap as 2 + 2 and
 * six as 3 + 3. The grid measures its own width (a container query), so it
 * wraps the same in a sidebar, a dialog or a phone sheet. Adds show on every
 * card, since they apply to whichever stat is rolled next.
 *
 * `variant="compact"`: cards from 58px, so five share a row from 314px, and
 * a short row centred under the full one.
 */
export function StatGrid(props: StatGridProps) {
  const { t } = useTranslation();
  const {
    stats,
    onRoll,
    adds,
    disabled,
    label = t("ui.stat-grid.label", "Stats"),
    columns,
    variant = "default",
    rollLabel,
    className,
  } = withCssProp(props);

  const count = stats.length;

  return (
    <div
      className={cx(containerStyles, className)}
      style={{ "--stat-count": columns ?? count } as CSSProperties}
    >
      <ul
        aria-label={label}
        className={gridStyles}
        data-count={!columns && count >= 2 && count <= 8 ? count : undefined}
        data-columns={columns ? "" : undefined}
        data-variant={variant}
        style={
          columns ? ({ "--stat-columns": columns } as CSSProperties) : undefined
        }
      >
        {stats.map((stat) => (
          <li key={stat.key} className={itemStyles}>
            <StatCard
              name={stat.name}
              value={stat.value}
              adds={adds}
              disabled={disabled}
              rollLabel={rollLabel}
              onRoll={onRoll ? () => onRoll(stat) : undefined}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
