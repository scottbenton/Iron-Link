/**
 * A stored message's words without its markup, for reading aloud. The HTML
 * is parsed inert (nothing in it runs or loads) and only its text is kept.
 */
export function messageHtmlToText(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent ?? "").replace(/\s+/g, " ").trim();
}
