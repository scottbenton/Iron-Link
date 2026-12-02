import type { GameIconPaths } from "./categoryIcons";

export interface GameIconGlyphProps {
  paths: GameIconPaths;
  /** Width and height in pixels; 1em follows the text around it. */
  size?: number | string;
}

// One Game Icon from the loaded set, drawn in the current text colour.
export function GameIconGlyph(props: GameIconGlyphProps) {
  const { paths, size = "1em" } = props;
  return (
    <svg
      viewBox="0 0 512 512"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden
      focusable={false}
    >
      {paths.map((d, index) => (
        <path key={index} d={d} />
      ))}
    </svg>
  );
}
