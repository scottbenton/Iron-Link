import { ReactRenderer } from "@tiptap/react";
import type {
  SuggestionKeyDownProps,
  SuggestionOptions,
  SuggestionProps,
} from "@tiptap/suggestion";
import type {
  ComponentType,
  ForwardRefExoticComponent,
  RefAttributes,
} from "react";
import tippy, { type Instance as TippyInstance } from "tippy.js";

import { setComboboxAttributes } from "./comboboxAttributes";

/** What a suggestion list answers keys with. */
export interface SuggestionListRef {
  onKeyDown: (props: SuggestionKeyDownProps) => boolean;
}

/** What every suggestion list is given besides Tiptap's own props. */
export interface SuggestionListState {
  // Escape closed the list for the current query: it draws nothing and
  // leaves every key to the editor.
  dismissed?: boolean;
}

/**
 * Workaround for the current typing incompatibility between Tippy.js and Tiptap
 * Suggestion utility.
 *
 * @see https://github.com/ueberdosis/tiptap/issues/2795#issuecomment-1160623792
 *
 * Adopted from
 * https://github.com/Doist/typist/blob/a1726a6be089e3e1452def641dfcfc622ac3e942/stories/typist-editor/constants/suggestions.ts#L169-L186
 */
const DOM_RECT_FALLBACK: DOMRect = {
  bottom: 0,
  height: 0,
  left: 0,
  right: 0,
  top: 0,
  width: 0,
  x: 0,
  y: 0,
  toJSON() {
    return {};
  },
};

/**
 * Shows `List` in a popup under the text that opened it, for a Tiptap
 * suggestion's `render`. The list answers the arrows and Enter through its
 * ref. Escape closes it until the query changes.
 */
export function createSuggestionPopup<Item, Selected>(
  List: ForwardRefExoticComponent<
    SuggestionProps<Item, Selected> &
      SuggestionListState &
      RefAttributes<SuggestionListRef>
  >,
): NonNullable<SuggestionOptions<Item, Selected>["render"]> {
  return () => {
    let component: ReactRenderer<SuggestionListRef> | undefined;
    let popup: TippyInstance | undefined;
    // The query Escape closed the list at. Until the query changes, the list
    // stays closed and arrows and Enter reach the editor.
    let dismissedQuery: string | null = null;
    let query = "";

    return {
      onStart: (props) => {
        dismissedQuery = null;
        query = props.query;
        component = new ReactRenderer(
          List as unknown as ComponentType<Record<string, unknown>>,
          { props, editor: props.editor },
        );

        popup = tippy("body", {
          getReferenceClientRect: () =>
            props.clientRect?.() ?? DOM_RECT_FALLBACK,
          appendTo: () => document.body,
          content: component.element,
          showOnCreate: true,
          interactive: true,
          trigger: "manual",
          placement: "bottom-start",
        })[0];
      },

      onUpdate(props) {
        query = props.query;
        const dismissed =
          dismissedQuery !== null && props.query === dismissedQuery;
        if (!dismissed && dismissedQuery !== null) {
          dismissedQuery = null;
          popup?.show();
        }
        component?.updateProps({ ...props, dismissed });

        popup?.setProps({
          getReferenceClientRect: () =>
            props.clientRect?.() ?? DOM_RECT_FALLBACK,
        });
      },

      onKeyDown(props) {
        if (props.event.key === "Escape") {
          // A second Escape is the editor's.
          if (dismissedQuery !== null) return false;
          dismissedQuery = query;
          popup?.hide();
          component?.updateProps({ dismissed: true });
          return true;
        }

        return component?.ref?.onKeyDown(props) ?? false;
      },

      onExit(props) {
        popup?.destroy();
        component?.destroy();
        setComboboxAttributes(props.editor.view.dom, null);

        // Remove references to the old popup and component upon destruction/exit.
        // (This should prevent redundant calls to `popup.destroy()`, which Tippy
        // warns in the console is a sign of a memory leak, as the `suggestion`
        // plugin seems to call `onExit` both when a suggestion menu is closed after
        // a user chooses an option, *and* when the editor itself is destroyed.)
        popup = undefined;
        component = undefined;
        dismissedQuery = null;
      },
    };
  };
}
