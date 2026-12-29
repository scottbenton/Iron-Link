import type { Editor } from "@tiptap/react";
import {
  type MouseEvent,
  type Ref,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { SEARCH_RESULTS_ANNOUNCE_DELAY_MS } from "hooks/useAnnounceSearchResults";

import { useSetAnnouncement } from "stores/appState.store";

import { setComboboxAttributes } from "./comboboxAttributes";
import type { SuggestionListRef } from "./createSuggestionPopup";

export interface SuggestionListboxOptions {
  ref: Ref<SuggestionListRef>;
  editor: Editor | undefined;
  // The suggestions, in the order they show. A new array starts again from
  // the first.
  options: readonly unknown[];
  dismissed: boolean;
  // Announced once typing settles, such as how many suggestions there are.
  message: string;
  onSelect: (index: number) => void;
}

/**
 * Suggestions as a listbox the editor controls: focus stays in the text,
 * which points at the highlighted option with aria-activedescendant.
 */
export function useSuggestionListbox(params: SuggestionListboxOptions) {
  const { ref, editor, options, dismissed, message, onSelect } = params;
  const count = options.length;
  const announce = useSetAnnouncement();
  const [highlighted, setHighlighted] = useState(0);
  const listboxId = useId();
  const open = !dismissed && count > 0;
  const optionId = (index: number) => `${listboxId}-option-${index}`;

  useEffect(() => {
    setHighlighted(0);
  }, [options]);

  // The menu scrolls past its height cap; keep the arrowed-to row in view.
  const optionRefs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    optionRefs.current[highlighted]?.scrollIntoView({ block: "nearest" });
  }, [highlighted]);

  // The editor is the combobox while the list shows, set in the same
  // commit that shows the list.
  const dom = editor?.view?.dom;
  useLayoutEffect(() => {
    if (!dom) return;
    setComboboxAttributes(
      dom,
      open
        ? {
            listboxId,
            activeId: `${listboxId}-option-${Math.min(highlighted, count - 1)}`,
          }
        : null,
    );
  }, [dom, open, listboxId, highlighted, count]);
  useEffect(() => {
    if (!dom) return;
    return () => setComboboxAttributes(dom, null);
  }, [dom]);

  useEffect(() => {
    if (dismissed) return;
    const timeout = setTimeout(
      () => announce(message),
      SEARCH_RESULTS_ANNOUNCE_DELAY_MS,
    );
    return () => clearTimeout(timeout);
  }, [announce, message, options, dismissed]);

  // Enter with nothing listed is kept from the editor, and picks nothing.
  const select = (index: number) => {
    if (index < count) onSelect(index);
  };

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }) => {
      if (dismissed) return false;
      switch (event.key) {
        case "ArrowUp":
          setHighlighted((highlighted + count - 1) % count);
          return true;
        case "ArrowDown":
          setHighlighted((highlighted + 1) % count);
          return true;
        case "Enter":
          select(highlighted);
          return true;
        default:
          return false;
      }
    },
  }));

  const getOptionProps = (index: number) => ({
    ref: (element: HTMLElement | null) => {
      optionRefs.current[index] = element;
    },
    role: "option",
    id: optionId(index),
    "aria-selected": index === highlighted,
    selected: index === highlighted,
    // Focus stays in the editor, which owns the caret.
    onMouseDown: (event: MouseEvent) => event.preventDefault(),
    onClick: () => select(index),
  });

  return { open, listboxId, getOptionProps };
}
