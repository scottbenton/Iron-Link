import { useTranslation } from "react-i18next";

import { useNow } from "../../hooks/useNow";
import { Tooltip } from "../Tooltip";
import { VisuallyHidden } from "../VisuallyHidden";
import { formatRelativeTime } from "./formatRelativeTime";

export interface RelativeTimeProps {
  date: Date;
  /**
   * The absolute time, such as "8:42 PM": shown on hover beside a relative
   * time, and in its place where `format` gives none.
   */
  absolute: string;
  /**
   * The relative text for `date` at `now`, or undefined to show `absolute`.
   * "Just now", "5 minutes ago", "2 hours ago" and so on by default.
   */
  format?: (date: Date, now: Date) => string | undefined;
  /** The default format's text for the last minute. */
  justNowLabel?: string;
  className?: string;
}

/**
 * A time shown relative to now ("5 minutes ago") that keeps itself up to
 * date. Every RelativeTime on the page reads one shared clock (`useNow`), so
 * a tick re-renders the labels alone, never the list they sit in. Hover shows
 * the absolute time, and a screen reader reads it after the relative one.
 */
export function RelativeTime(props: RelativeTimeProps) {
  const { t } = useTranslation();
  const {
    date,
    absolute,
    justNowLabel = t("ui.relative-time.just-now", "Just now"),
    format = (value: Date, now: Date) =>
      formatRelativeTime(value, now, justNowLabel),
    className,
  } = props;
  const now = useNow();
  const relative = format(date, new Date(now));
  const dateTime = date.toISOString();

  if (relative === undefined) {
    return (
      <time dateTime={dateTime} className={className}>
        {absolute}
      </time>
    );
  }
  return (
    <Tooltip title={absolute}>
      <time dateTime={dateTime} className={className}>
        {relative}
        <VisuallyHidden>
          {" "}
          {t("ui.relative-time.absolute", "({{absolute}})", { absolute })}
        </VisuallyHidden>
      </time>
    </Tooltip>
  );
}
