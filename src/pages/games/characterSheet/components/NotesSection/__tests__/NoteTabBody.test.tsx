import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useNotesScrolled } from "../Layout";
import { NoteTabBody } from "../NoteTabs/NoteTabBody";

function ScrolledState() {
  return <p>{useNotesScrolled() ? "scrolled" : "at top"}</p>;
}

function scroll(element: HTMLElement, sizes: { top: number; height: number }) {
  Object.defineProperty(element, "scrollHeight", { value: sizes.height });
  Object.defineProperty(element, "clientHeight", { value: 100 });
  element.scrollTop = sizes.top;
  fireEvent.scroll(element);
}

describe("NoteTabBody", () => {
  it("tells the toolbar when the view under it scrolls down and back", () => {
    render(
      <NoteTabBody>
        <ScrolledState />
        <div data-testid="view" />
      </NoteTabBody>,
    );
    const view = screen.getByTestId("view");

    scroll(view, { top: 40, height: 500 });
    expect(screen.getByText("scrolled")).toBeInTheDocument();

    scroll(view, { top: 0, height: 500 });
    expect(screen.getByText("at top")).toBeInTheDocument();
  });

  it("ignores a strip scrolling sideways", () => {
    render(
      <NoteTabBody>
        <ScrolledState />
        <div data-testid="view" />
        <div data-testid="strip" />
      </NoteTabBody>,
    );

    scroll(screen.getByTestId("view"), { top: 40, height: 500 });
    scroll(screen.getByTestId("strip"), { top: 0, height: 100 });
    expect(screen.getByText("scrolled")).toBeInTheDocument();
  });
});
