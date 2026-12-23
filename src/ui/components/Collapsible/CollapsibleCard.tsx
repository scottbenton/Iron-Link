import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { CaretRight } from "@phosphor-icons/react";
import { ElementType, ReactNode, useId } from "react";

import { CssProp, withCssProp } from "ui/styles/cssProp";
import { focusRing } from "ui/styles/focus";

import { css, cx } from "styled-system/css";

import { collapsiblePanelStyles } from "./collapsibleStyles";

// An inset panel: the muted band a world entry's Details sit in. SecretCard
// is the dashed twin for Guide-only content.
const rootStyles = css({
  display: "grid",
  minWidth: 0,
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "border.default",
  borderRadius: "lg",
  background: "bg.muted",
  color: "fg.default",
  // The header reaches the edges; the clip keeps its hover and focus inside
  // the corners.
  overflow: "hidden",
});

const headerStyles = css({
  display: "flex",
  margin: 0,
  color: "fg.muted",
  fontFamily: "heading",
  fontWeight: "bold",
  fontSize: "xs",
  lineHeight: "snug",
  textTransform: "uppercase",
  letterSpacing: "label",
});

const triggerStyles = css({
  display: "flex",
  alignItems: "center",
  gap: "2",
  flex: "1 1 auto",
  minWidth: 0,
  minHeight: "control.sm",
  margin: 0,
  paddingInline: "4",
  paddingBlock: "2",
  border: 0,
  background: "transparent",
  color: "inherit",
  font: "inherit",
  letterSpacing: "inherit",
  textTransform: "inherit",
  textAlign: "start",
  cursor: "pointer",
  WebkitTapHighlightColor: "transparent",
  outline: "none",
  transition: "background-color token(durations.fast) linear",
  _hover: { background: "overlay.hover" },
  _focusVisible: focusRing.inset,
  _touch: { minHeight: "touch" },
  "& [data-card-icon]": {
    display: "inline-flex",
    flex: "none",
    "& > svg": { width: "16px", height: "16px" },
  },
  "& [data-caret]": {
    flex: "none",
    width: "14px",
    height: "14px",
    marginInlineStart: "auto",
    transition: "rotate token(durations.normal) token(easings.out)",
    _reducedMotion: { transition: "none" },
  },
  "&[data-panel-open] [data-caret]": { rotate: "90deg" },
});

const labelStyles = css({
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

const bodyStyles = css({
  minWidth: 0,
  paddingInline: "4",
  paddingBlockStart: "1",
  paddingBlockEnd: "4",
});

export interface CollapsibleCardProps extends CssProp {
  /** The section's name, in the header. */
  label: ReactNode;
  /** Before the label. */
  icon?: ReactNode;
  children: ReactNode;
  /** The heading element around the header's button, such as "h3". */
  headingAs?: ElementType;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/**
 * A section in an inset panel whose header opens and closes it, such as a
 * world entry's Details. The section is named by its label, and the header
 * is a button inside a heading, so the heading stays in the outline. For
 * Guide-only content use `SecretCard` with `collapsible`.
 */
export function CollapsibleCard(props: CollapsibleCardProps) {
  const {
    label,
    icon,
    children,
    headingAs: Heading = "div",
    defaultOpen = true,
    open,
    onOpenChange,
    className,
  } = withCssProp<CollapsibleCardProps>(props);
  const labelId = useId();
  return (
    <BaseCollapsible.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      render={<section aria-labelledby={labelId} />}
      className={cx(rootStyles, className)}
    >
      <Heading className={headerStyles}>
        <BaseCollapsible.Trigger className={triggerStyles}>
          {icon && (
            <span data-card-icon="" aria-hidden>
              {icon}
            </span>
          )}
          <span id={labelId} className={labelStyles}>
            {label}
          </span>
          <CaretRight data-caret="" weight="bold" aria-hidden />
        </BaseCollapsible.Trigger>
      </Heading>
      <BaseCollapsible.Panel className={collapsiblePanelStyles}>
        <div className={bodyStyles}>{children}</div>
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  );
}
