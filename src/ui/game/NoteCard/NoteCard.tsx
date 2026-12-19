import { ReactNode, forwardRef, useId } from "react";

import { css, cx } from "styled-system/css";

import { Card, CardLinkOverlay, CardProps } from "../../components/Card";
import type { CardLinkOverlayProps } from "../../components/Card";

// The same small inset on every side, so a small icon button at either end
// sits in the card's corner with even space around it.
const cardStyles = css({
  alignContent: "center",
  padding: "1",
});

// As tall as a small icon button, so the inset above and below one matches
// the inset beside it.
const rowStyles = css({
  display: "flex",
  alignItems: "center",
  gap: "2",
  minWidth: 0,
  minHeight: "control.sm",
  _touch: { minHeight: "control.md" },
});

// A small icon button's square, so the icon sits in the same corner pocket
// as a drag handle or menu button would.
const iconStyles = css({
  flex: "none",
  display: "inline-grid",
  placeItems: "center",
  width: "control.sm",
  _touch: { width: "control.md" },
  color: "fg.muted",
  fontSize: "20px",
});

const textStyles = css({
  display: "grid",
  gap: "0.5",
  flex: "1 1 auto",
  minWidth: 0,
});

const titleStyles = css({
  // Resets for a link rendered as a button, for a card that opens a dialog.
  margin: 0,
  padding: 0,
  border: 0,
  background: "transparent",
  textAlign: "start",
  fontWeight: "semibold",
  lineHeight: "snug",
  overflowWrap: "anywhere",
});

// A small icon button's square at the end, beside the item's menu, so the
// marker lines up with the menu rather than the title's last line.
const markerStyles = css({
  flex: "none",
  display: "inline-grid",
  placeItems: "center",
  width: "control.sm",
  _touch: { width: "control.md" },
});

const subtitleStyles = css({
  fontSize: "sm",
  lineHeight: "snug",
  color: "fg.muted",
});

export interface NoteCardProps extends Omit<CardProps, "title" | "children"> {
  /** The item's kind, such as a folder or note icon. Decorative. */
  icon: ReactNode;
  /** The item's name; it is the link's whole name. */
  title: ReactNode;
  /**
   * A `NoteCardMarker` at the end, before `action`, such as who can see the
   * item. Its name is read as part of the link's description.
   */
  marker?: ReactNode;
  /**
   * A line under the title, such as an entry count or the item's kind. It
   * is read as the link's description.
   */
  subtitle?: ReactNode;
  /**
   * The link that opens the item, laid over the whole card: an `href` and
   * click handlers, or `render={<button type="button" />}` for a card that
   * opens a dialog.
   */
  link: CardLinkOverlayProps;
  /** A control at the start, such as a drag handle. */
  start?: ReactNode;
  /** A control at the end, such as the item's menu. */
  action?: ReactNode;
}

/**
 * A compact card for one item in a Notes folder: a folder, a note, a world
 * category. The whole card opens it, and `start` and `action` keep their own
 * clicks. Lay a set out in a grid whose rows stretch, so cards with and
 * without a subtitle line up.
 */
export const NoteCard = forwardRef<HTMLDivElement, NoteCardProps>(
  function NoteCard(props, ref) {
    const {
      icon,
      title,
      marker,
      subtitle,
      link,
      start,
      action,
      className,
      ...rest
    } = props;
    const subtitleId = useId();
    const markerId = useId();
    const describedBy =
      [
        link["aria-describedby"],
        subtitle ? subtitleId : undefined,
        marker ? markerId : undefined,
      ]
        .filter(Boolean)
        .join(" ") || undefined;
    return (
      <Card
        ref={ref}
        padding="none"
        className={cx(cardStyles, className)}
        {...rest}
      >
        <div className={rowStyles}>
          {start}
          <span aria-hidden className={iconStyles}>
            {icon}
          </span>
          <span className={textStyles}>
            <CardLinkOverlay
              {...link}
              aria-describedby={describedBy}
              className={cx(titleStyles, link.className)}
            >
              {title}
            </CardLinkOverlay>
            {subtitle && (
              <span id={subtitleId} className={subtitleStyles}>
                {subtitle}
              </span>
            )}
          </span>
          {/* Hidden from the reading order, since the link reads it in its
              description. */}
          {marker && (
            <span id={markerId} aria-hidden className={markerStyles}>
              {marker}
            </span>
          )}
          {action}
        </div>
      </Card>
    );
  },
);
