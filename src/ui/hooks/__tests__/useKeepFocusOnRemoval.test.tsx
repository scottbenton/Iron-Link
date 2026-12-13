import { render, screen } from "@testing-library/react";
import { useRef } from "react";
import { describe, expect, it } from "vitest";

import {
  itemAtOrBefore,
  useKeepFocusOnRemoval,
} from "../useKeepFocusOnRemoval";

function List(props: { items: string[] }) {
  const { items } = props;
  const listRef = useRef<HTMLUListElement>(null);
  const onFocus = useKeepFocusOnRemoval({
    locate: (target) => {
      const key = target.getAttribute("data-key");
      return key ? { key, index: items.indexOf(key) } : null;
    },
    getReplacement: ({ index }) =>
      itemAtOrBefore(
        Array.from(listRef.current?.querySelectorAll("button") ?? []),
        index,
      ),
  });
  return (
    <>
      <ul ref={listRef} onFocus={onFocus}>
        {items.map((item) => (
          <li key={item}>
            <button data-key={item}>{item}</button>
          </li>
        ))}
      </ul>
      <button>Elsewhere</button>
    </>
  );
}

describe("useKeepFocusOnRemoval", () => {
  it("moves focus to the item that took the removed one's place", () => {
    const { rerender } = render(<List items={["a", "b", "c"]} />);
    screen.getByRole("button", { name: "b" }).focus();

    rerender(<List items={["a", "c"]} />);

    expect(screen.getByRole("button", { name: "c" })).toHaveFocus();
  });

  it("moves focus to the one before when the last item goes", () => {
    const { rerender } = render(<List items={["a", "b"]} />);
    screen.getByRole("button", { name: "b" }).focus();

    rerender(<List items={["a"]} />);

    expect(screen.getByRole("button", { name: "a" })).toHaveFocus();
  });

  it("leaves focus alone once it has moved somewhere else", () => {
    const { rerender } = render(<List items={["a", "b"]} />);
    screen.getByRole("button", { name: "b" }).focus();
    screen.getByRole("button", { name: "Elsewhere" }).focus();

    rerender(<List items={["a"]} />);

    expect(screen.getByRole("button", { name: "Elsewhere" })).toHaveFocus();
  });
});
