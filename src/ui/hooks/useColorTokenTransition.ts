import { useLayoutEffect, useRef } from "react";

import type { UIColorMode } from "ui/theme";
import { semanticTokens } from "ui/theme/tokens";
import { prefersReducedMotion } from "ui/theme/uiMotion";

// Surfaces and lines change slowly, on the landscape's clock
// (DayNightScene). Words wait until the surfaces behind them are half way,
// a grey that light and dark text both read on, and change there almost at
// once. Fading them slowly would take them through that same grey.
const SURFACES = "2s cubic-bezier(0.65, 0, 0.35, 1)";
const WORDS = "0.12s linear 0.94s";
// Long enough for every token to arrive.
const SETTLE_MS = 2200;

interface ModeToken {
  /** The token's CSS variable. */
  name: string;
  /** Whether it colours words and icons rather than surfaces and lines. */
  words: boolean;
}

const kebab = (segment: string) =>
  segment.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/** The colour tokens under `node` that have one value by day and another by night. */
function modeTokens(node: unknown, path: string[]): ModeToken[] {
  if (typeof node !== "object" || node === null) return [];
  if ("value" in node) {
    if (typeof node.value !== "object") return [];
    const last = path[path.length - 1];
    return [
      {
        name: `--colors-${path.map(kebab).join("-")}`,
        words: path[0] === "fg" || last === "fg" || last === "onSolid",
      },
    ];
  }
  return Object.entries(node).flatMap(([key, child]) =>
    modeTokens(child, [...path, key]),
  );
}

const tokens = modeTokens(semanticTokens.colors, []);

const transition = tokens
  .map((token) => `${token.name} ${token.words ? WORDS : SURFACES}`)
  .join(", ");

let registered = false;

/**
 * Tells the browser the mode's tokens are colours. A custom property is
 * only text to it until then, and text cannot move from one value to
 * another. The browser has to have styled the page with the tokens as
 * colours once before it will move them, so this runs when the page mounts,
 * not when the mode changes.
 */
function registerTokens() {
  if (registered) return;
  if (typeof CSS === "undefined" || !("registerProperty" in CSS)) return;
  for (const token of tokens) {
    try {
      CSS.registerProperty({
        name: token.name,
        syntax: "<color>",
        inherits: true,
        initialValue: "transparent",
      });
    } catch {
      // Registered already, by an earlier copy of this module.
    }
  }
  registered = true;
}

/**
 * Makes a change of colour mode a movement instead of a jump: when `mode`
 * changes, every colour token that differs between light and dark travels
 * to its new value, and so does everything painted with one, whatever the
 * component. The tokens live on <html>, so the transition is set there, in
 * a layout effect so it is in place before the new mode reaches the
 * document, and taken off once the tokens have arrived. Until then no
 * element runs a transition of its own, unless it is inside one marked
 * `data-turns-with-color-mode`, whose transitions are part of the turn.
 * Does nothing under
 * reduced motion; where custom properties cannot be registered, the mode
 * changes at once.
 */
export function useColorTokenTransition(mode: UIColorMode) {
  const settledMode = useRef(mode);

  useLayoutEffect(registerTokens, []);

  useLayoutEffect(() => {
    if (settledMode.current === mode) return;
    settledMode.current = mode;
    if (prefersReducedMotion()) return;

    const root = document.documentElement;
    const settle = () => {
      root.style.transition = "";
      delete root.dataset.colorModeTurning;
    };
    root.style.transition = transition;
    // Holds every element's own transitions meanwhile (ui/theme/globalCss).
    root.dataset.colorModeTurning = "";
    const timer = setTimeout(settle, SETTLE_MS);
    return () => {
      clearTimeout(timer);
      settle();
    };
  }, [mode]);
}
