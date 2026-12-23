import { PropsWithChildren, UIEvent, useState } from "react";

import { Flex } from "ui/primitives";
import { flowsWhileTextEditing } from "ui/styles/textEditing";

import { NotesScrolledContext } from "../Layout";

// An open tab's column: a toolbar that stays put over a view that scrolls
// itself (a folder's items, a note's text, the world). It notices that view
// scrolling, so the toolbar can draw its rule.
export function NoteTabBody(props: PropsWithChildren) {
  const { children } = props;
  const [scrolled, setScrolled] = useState(false);

  const onScrollCapture = (event: UIEvent<HTMLElement>) => {
    const target = event.target;
    // Only something that scrolls up and down, not a strip scrolling sideways.
    if (
      !(target instanceof HTMLElement) ||
      target.scrollHeight <= target.clientHeight
    ) {
      return;
    }
    setScrolled(target.scrollTop > 0);
  };

  return (
    <NotesScrolledContext.Provider value={scrolled}>
      <Flex
        flexDirection="column"
        height="100%"
        css={flowsWhileTextEditing}
        onScrollCapture={onScrollCapture}
      >
        {children}
      </Flex>
    </NotesScrolledContext.Provider>
  );
}
