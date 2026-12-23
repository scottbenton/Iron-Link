import { ReactNode } from "react";

import { css, cx } from "styled-system/css";

import type { HeadingComponent } from "../../components/HeadingOffset";
import { CssProp, withCssProp } from "../../styles/cssProp";

/**
 * A muted band, for sections inside a dense sheet. The plain variant is the
 * title alone, for sections that sit close together.
 */
const rootStyles = css({
  boxSizing: "border-box",
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  columnGap: "4",
  rowGap: "2",
  minHeight: "control.md",
  paddingBlock: "1",
  paddingInline: "3",
  borderRadius: "md",
  background: "bg.emphasized",
  color: "fg.default",
  fontFamily: "body",
  "&[data-variant=plain]": {
    minHeight: "auto",
    paddingBlock: 0,
    paddingInline: 0,
    borderRadius: 0,
    background: "transparent",
  },
});

const textStyles = css({
  display: "flex",
  flexDirection: "column",
  gap: "0.5",
  flex: "1 1 200px",
  minWidth: 0,
  // A plain title is short, so its actions stay on its line in a narrow
  // column.
  "[data-variant=plain] > &": { flex: "1 1 auto" },
});

// The label is quiet: uppercase and muted, like the old grey section
// headings on the sheet.
const headingStyles = css({
  margin: 0,
  fontFamily: "heading",
  fontWeight: "bold",
  fontSize: "md",
  lineHeight: "tight",
  textTransform: "uppercase",
  letterSpacing: "label",
  color: "fg.muted",
  textWrap: "balance",
  overflowWrap: "anywhere",
  "[data-variant=plain] &": { fontSize: "xs" },
});

const descriptionStyles = css({
  margin: 0,
  color: "fg.muted",
  fontSize: "sm",
  lineHeight: "normal",
});

const actionsStyles = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "1",
});

export interface SectionHeadingProps extends CssProp {
  title: ReactNode;
  /** The heading level; headings nest by section (CLAUDE.md). */
  as?: HeadingComponent;
  /** An id for the heading, for aria-labelledby on the section. */
  id?: string;
  /** A line of help under the title. */
  description?: ReactNode;
  /** Buttons at the end of the row. */
  actions?: ReactNode;
  /**
   * `plain`: a smaller title with no band, for a column of sections that
   * sit close together, such as the character sheet's.
   */
  variant?: "band" | "plain";
  className?: string;
}

/**
 * A section's heading in a muted band, or plain, with optional actions
 * beside it, for sections inside a dense sheet.
 */
export function SectionHeading(props: SectionHeadingProps) {
  const {
    title,
    as: Heading = "h2",
    id,
    description,
    actions,
    variant = "band",
    className,
  } = withCssProp(props);

  return (
    <div className={cx(rootStyles, className)} data-variant={variant}>
      <div className={textStyles}>
        <Heading id={id} className={headingStyles}>
          {title}
        </Heading>
        {description && <p className={descriptionStyles}>{description}</p>}
      </div>
      {actions && <div className={actionsStyles}>{actions}</div>}
    </div>
  );
}
