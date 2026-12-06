import type { SystemStyleObject } from "styled-system/types";

/**
 * The browser's own look for text people write: headings, paragraphs,
 * lists, quotes and rules. Panda's reset clears these, so spread this into
 * whatever shows written HTML (the notes editor, a log message) and adjust
 * from there. Use the parent's own rule, `"& h1"` and so on, to change one.
 */
export const flowContentStyles = {
  "& h1": { fontSize: "2em", marginBlock: "0.67em", fontWeight: "bold" },
  "& h2": { fontSize: "1.5em", marginBlock: "0.83em", fontWeight: "bold" },
  "& h3": { fontSize: "1.17em", marginBlock: "1em", fontWeight: "bold" },
  "& h4": { fontSize: "1em", marginBlock: "1.33em", fontWeight: "bold" },
  "& h5": { fontSize: "0.83em", marginBlock: "1.67em", fontWeight: "bold" },
  "& h6": { fontSize: "0.67em", marginBlock: "2.33em", fontWeight: "bold" },
  "& p": { marginBlock: "1em" },
  "& :is(ul, ol)": { marginBlock: "1em", paddingInlineStart: "40px" },
  "& ul": { listStyleType: "disc" },
  "& ol": { listStyleType: "decimal" },
  "& :is(ul, ol) ul": { listStyleType: "circle" },
  "& :is(ul, ol) :is(ul, ol) ul": { listStyleType: "square" },
  "& :is(ul, ol) :is(ul, ol)": { marginBlock: 0 },
  "& li": { display: "list-item" },
  "& pre": { marginBlock: "1em" },
  "& blockquote": { marginBlock: "1em", marginInline: "40px" },
  "& hr": {
    marginBlock: "0.5em",
    borderWidth: "1px",
    borderStyle: "inset",
    borderColor: "currentColor",
  },
  // A chip that links (a mention) keeps the chip's own quieter look.
  "& a:not([data-chip-main])": {
    color: "accent.fg",
    textDecoration: "underline",
  },
} satisfies SystemStyleObject;
