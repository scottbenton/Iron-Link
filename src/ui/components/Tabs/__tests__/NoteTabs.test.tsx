import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { UIProvider } from "../../UIProvider";
import { NoteTabs } from "../NoteTabs";

const tabs = [
  { id: "notes-1", label: "Session 4" },
  { id: "log", label: "Game Log", pinned: true, unread: 2 },
];

// jsdom has no layout, so no scrolling the open note into view.
beforeAll(() => {
  Element.prototype.scrollBy ??= () => {};
});

describe("pinned note tabs", () => {
  it("come first, have no close button and ignore Delete", () => {
    const onClose = vi.fn();
    render(
      <NoteTabs
        tabs={tabs}
        value="notes-1"
        onValueChange={() => {}}
        onClose={onClose}
      />,
    );

    const [first, second] = screen.getAllByRole("tab");
    expect(first).toHaveAccessibleName("Game Log, 2 new");
    expect(second).toHaveAccessibleName("Session 4");
    // Close buttons are for a pointer; Delete is the keyboard's way.
    expect(screen.queryByLabelText("Close Game Log")).not.toBeInTheDocument();
    const close = screen.getByLabelText("Close Session 4");
    expect(close).toHaveAttribute("aria-hidden", "true");
    expect(close).toHaveAttribute("tabindex", "-1");
    expect(second).toHaveAttribute("aria-keyshortcuts", "Delete");
    expect(first).not.toHaveAttribute("aria-keyshortcuts");

    fireEvent.keyDown(first, { key: "Delete" });
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(second, { key: "Delete" });
    expect(onClose).toHaveBeenCalledWith("notes-1");
  });

  it("drop the unread count while open", () => {
    render(
      <NoteTabs
        tabs={tabs}
        value="log"
        onValueChange={() => {}}
        onClose={() => {}}
      />,
    );
    expect(screen.getAllByRole("tab")[0]).toHaveAccessibleName("Game Log");
  });
});

function ReorderableStrip(props: {
  announce: (message: string) => void;
  onMove?: (id: string, index: number) => void;
}) {
  const [order, setOrder] = useState(["s1", "s2", "s3"]);
  const labels: Record<string, string> = {
    s1: "Session 1",
    s2: "Session 2",
    s3: "Session 3",
  };
  return (
    <UIProvider announce={props.announce}>
      <NoteTabs
        tabs={[
          { id: "log", label: "Game Log", pinned: true },
          ...order.map((id) => ({ id, label: labels[id] })),
        ]}
        value="s1"
        onValueChange={() => {}}
        onClose={() => {}}
        onMove={(id, index) => {
          props.onMove?.(id, index);
          setOrder((current) => {
            const next = current.filter((other) => other !== id);
            next.splice(index, 0, id);
            return next;
          });
        }}
      />
    </UIProvider>
  );
}

const tabNames = () => screen.getAllByRole("tab").map((tab) => tab.textContent);

describe("reordering note tabs", () => {
  it("moves a note from its menu and announces where it landed", async () => {
    const announce = vi.fn();
    render(<ReorderableStrip announce={announce} />);

    fireEvent.contextMenu(screen.getByRole("tab", { name: "Session 1" }));
    const menu = await screen.findByRole("menu");
    for (const name of ["Move Left", "Move to Start"]) {
      expect(within(menu).getByRole("menuitem", { name })).toHaveAttribute(
        "aria-disabled",
        "true",
      );
    }
    expect(within(menu).getByRole("menuitem", { name: "Close" })).toBeVisible();
    fireEvent.click(
      within(menu).getByRole("menuitem", { name: "Move to End" }),
    );

    expect(tabNames()).toEqual([
      "Game Log",
      "Session 2",
      "Session 3",
      "Session 1",
    ]);
    expect(announce).toHaveBeenCalledWith(
      "Session 1 moved to position 3 of 3.",
    );
  });

  it("gives a pinned tab no menu and keeps it first", async () => {
    render(<ReorderableStrip announce={vi.fn()} />);
    fireEvent.contextMenu(screen.getByRole("tab", { name: "Game Log" }));
    await act(async () => {});
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    fireEvent.contextMenu(screen.getByRole("tab", { name: "Session 2" }));
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Move to Start" }),
    );
    expect(tabNames()[0]).toBe("Game Log");
    expect(tabNames()[1]).toBe("Session 2");
  });

  it("moves the focused note one place with Alt+Shift and the arrows", () => {
    const onMove = vi.fn();
    render(<ReorderableStrip announce={vi.fn()} onMove={onMove} />);
    const tab = screen.getByRole("tab", { name: "Session 2" });
    expect(tab).toHaveAttribute(
      "aria-keyshortcuts",
      "Alt+Shift+ArrowLeft Alt+Shift+ArrowRight Delete",
    );
    act(() => tab.focus());
    fireEvent.keyDown(tab, { key: "ArrowRight", altKey: true, shiftKey: true });
    expect(onMove).toHaveBeenCalledWith("s2", 2);
    expect(screen.getByRole("tab", { name: "Session 2" })).toHaveFocus();
  });
});
