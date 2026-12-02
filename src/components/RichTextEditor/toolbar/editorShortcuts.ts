import { ModifierKeys } from "stores/accessibility.store";

/**
 * The keys the editor binds to toolbar actions, in ProseMirror's syntax
 * (`Mod` is Cmd on Apple devices, Ctrl elsewhere). These are StarterKit's own
 * bindings, and `@` is the mention trigger; `editorShortcuts.test.ts` presses
 * each one in the Notes editor, so a binding that moves or is overridden
 * fails there rather than leaving a hint that lies.
 */
export const EDITOR_SHORTCUTS = {
  bold: "Mod-b",
  italic: "Mod-i",
  strike: "Mod-Shift-s",
  "bullet-list": "Mod-Shift-8",
  "ordered-list": "Mod-Shift-7",
  blockquote: "Mod-Shift-b",
  indent: "Tab",
  outdent: "Shift-Tab",
  mention: "@",
} as const;

export type EditorShortcut = keyof typeof EDITOR_SHORTCUTS;

/**
 * Whether `Mod` means Cmd, decided as ProseMirror's keymap decides it, so a
 * hint names the modifier the binding really listens for.
 */
export function isApplePlatform(
  platform = typeof navigator === "undefined" ? "" : navigator.platform,
): boolean {
  return /Mac|iP(hone|[oa]d)/.test(platform);
}

/** Translated key names for hints off Apple devices, and Tab everywhere. */
export interface ShortcutKeyNames {
  ctrl: string;
  shift: string;
  tab: string;
}

export interface ShortcutDescription {
  /** For the tooltip: "Ctrl+Shift+7", or "⇧⌘7" on Apple devices. */
  label: string;
  /** For `aria-keyshortcuts`: "Control+Shift+7", or "Shift+Meta+7". */
  aria: string;
}

function parseBinding(binding: string) {
  const parts = binding.split("-");
  const key = parts[parts.length - 1];
  const modifiers = parts.slice(0, -1);
  return {
    key,
    mod: modifiers.includes("Mod"),
    shift: modifiers.includes("Shift"),
  };
}

export function describeShortcut(
  binding: string,
  options: { apple: boolean; keyNames: ShortcutKeyNames },
): ShortcutDescription {
  const { apple, keyNames } = options;
  const { key, mod, shift } = parseBinding(binding);
  const keyLabel = key === "Tab" ? keyNames.tab : key.toUpperCase();
  const ariaKey = key.length === 1 ? key.toUpperCase() : key;

  const aria = [
    mod && !apple ? "Control" : null,
    shift ? "Shift" : null,
    mod && apple ? "Meta" : null,
    ariaKey,
  ]
    .filter(Boolean)
    .join("+");

  // Apple writes modifiers as symbols, Shift before Cmd, with no joiner.
  const label = apple
    ? `${shift ? "⇧" : ""}${mod ? "⌘" : ""}${keyLabel}`
    : [mod ? keyNames.ctrl : null, shift ? keyNames.shift : null, keyLabel]
        .filter(Boolean)
        .join("+");

  return { label, aria };
}

/**
 * Whether one of the reader's own game shortcuts (Accessibility settings)
 * takes this binding's keys too. Those listen on the whole window and only
 * check that their modifier is held, so the editor's command and theirs
 * would both run. Letters compare either case, since Shift changes them.
 */
export function isTakenByGameKeybind(
  binding: string,
  options: {
    apple: boolean;
    modifierKey: ModifierKeys | undefined;
    keybinds: Record<string, string>;
  },
): boolean {
  const { apple, modifierKey, keybinds } = options;
  const { key, mod } = parseBinding(binding);
  if (!mod || !modifierKey) return false;
  const editorModifier = apple ? ModifierKeys.Meta : ModifierKeys.Control;
  if (modifierKey !== editorModifier) return false;
  return Object.values(keybinds).some(
    (bound) => bound.toLowerCase() === key.toLowerCase(),
  );
}
