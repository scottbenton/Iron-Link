/**
 * Focus shortcuts are stored and matched by `KeyboardEvent.code`, the
 * physical key, because `key` changes with the modifier held: Option+1 on
 * macOS is "¡", so a shortcut saved as "1" would never fire with Option.
 */

/** Keys that never become a shortcut: Tab moves focus, and modifiers alone. */
const IGNORED_CODES = new Set([
  "Tab",
  "ShiftLeft",
  "ShiftRight",
  "ControlLeft",
  "ControlRight",
  "AltLeft",
  "AltRight",
  "MetaLeft",
  "MetaRight",
  "OSLeft",
  "OSRight",
  "CapsLock",
  "Fn",
  "FnLock",
  "ContextMenu",
]);

/** Whether a key press may be saved as a shortcut's key. */
export function isShortcutCode(code: string): boolean {
  return code !== "" && code !== "Escape" && !IGNORED_CODES.has(code);
}

/** "KeyN" reads "N" and "Digit1" reads "1"; other codes read as they are. */
export function formatShortcutCode(code: string): string {
  const match = /^(?:Key|Digit)(.)$/.exec(code);
  return match ? match[1] : code;
}

// The characters a US layout types on each key, with and without Shift.
const CHARACTER_CODES: Record<string, string> = {
  " ": "Space",
  "-": "Minus",
  _: "Minus",
  "=": "Equal",
  "+": "Equal",
  "[": "BracketLeft",
  "{": "BracketLeft",
  "]": "BracketRight",
  "}": "BracketRight",
  "\\": "Backslash",
  "|": "Backslash",
  ";": "Semicolon",
  ":": "Semicolon",
  "'": "Quote",
  '"': "Quote",
  "`": "Backquote",
  "~": "Backquote",
  ",": "Comma",
  "<": "Comma",
  ".": "Period",
  ">": "Period",
  "/": "Slash",
  "?": "Slash",
  "!": "Digit1",
  "@": "Digit2",
  "#": "Digit3",
  $: "Digit4",
  "%": "Digit5",
  "^": "Digit6",
  "&": "Digit7",
  "*": "Digit8",
  "(": "Digit9",
  ")": "Digit0",
};

/**
 * Reads a shortcut stored as the `key` of its press ("n", "1"), as the
 * accessibility settings' version 0 stored them, as the code of that key. Named keys
 * ("F2", "ArrowUp") are already their code. Returns undefined for a key
 * that can't be a shortcut (Tab, a modifier).
 */
export function keyToShortcutCode(key: string): string | undefined {
  let code = key;
  if (/^[a-z]$/i.test(key)) code = `Key${key.toUpperCase()}`;
  else if (/^[0-9]$/.test(key)) code = `Digit${key}`;
  else if (Object.prototype.hasOwnProperty.call(CHARACTER_CODES, key)) {
    code = CHARACTER_CODES[key];
  } else if (["Shift", "Control", "Alt", "Meta", "OS"].includes(key)) {
    return undefined;
  }
  return isShortcutCode(code) ? code : undefined;
}
