import type { ReactNode } from "react";

import { Surface } from "ui/components/Surface";
import { Box } from "ui/primitives";

export interface SuggestionListboxProps {
  id: string;
  label: string;
  children: ReactNode;
}

/** The popup's surface, scrolling past its height cap, around its listbox. */
export function SuggestionListbox(props: SuggestionListboxProps) {
  const { id, label, children } = props;
  return (
    <Surface
      tone="flat"
      radius="md"
      css={{
        borderColor: "border.control",
        boxShadow: "popover",
        maxHeight: "320px",
        // Leaves the line being written, and the bar over it, in view.
        _textEditing: { maxHeight: "calc(var(--text-editing-height) * 0.4)" },
        overflowY: "auto",
        // In case there are contiguous stretches of long text that can't wrap:
        overflowX: "hidden",
      }}
    >
      <Box role="listbox" id={id} aria-label={label} paddingBlock="1">
        {children}
      </Box>
    </Surface>
  );
}
