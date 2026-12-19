import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { UIProvider } from "../../UIProvider";
import { SortableHandle } from "../SortableHandle";
import { SortableList } from "../SortableList";
import { useSortableItem } from "../useSortableItem";

const names: Record<string, string> = {
  iron: "Iron",
  edge: "Edge",
  heart: "Heart",
};

function Row(props: { id: string }) {
  const item = useSortableItem({ id: props.id });
  return (
    <li ref={item.setNodeRef} style={item.style}>
      <SortableHandle item={item} label={`Move ${names[props.id]}`} />
      {names[props.id]}
    </li>
  );
}

function Harness(props: { announce: (message: string) => void }) {
  const [ids, setIds] = useState(["iron", "edge", "heart"]);
  return (
    <UIProvider announce={props.announce}>
      <SortableList
        ids={ids}
        getName={(id) => names[id]}
        onMove={(id, toIndex) =>
          setIds((current) => {
            const next = current.filter((other) => other !== id);
            next.splice(toIndex, 0, id);
            return next;
          })
        }
      >
        <ul>
          {ids.map((id) => (
            <Row key={id} id={id} />
          ))}
        </ul>
      </SortableList>
    </UIProvider>
  );
}

const order = () =>
  screen.getAllByRole("listitem").map((item) => item.textContent);

describe("SortableHandle", () => {
  it("moves an item from its menu, announces it and keeps focus on the handle", async () => {
    const user = userEvent.setup();
    const announce = vi.fn();
    render(<Harness announce={announce} />);

    const handle = screen.getByRole("button", { name: "Move Iron" });
    expect(handle).toHaveAttribute("aria-haspopup", "menu");
    expect(handle).not.toHaveAttribute("aria-roledescription");
    await user.click(handle);
    const menu = await screen.findByRole("menu");
    await user.click(
      within(menu).getByRole("menuitem", { name: "Move to Bottom" }),
    );

    expect(order()).toEqual(["Edge", "Heart", "Iron"]);
    expect(announce).toHaveBeenCalledWith("Iron moved to position 3 of 3.");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Move Iron" })).toHaveFocus(),
    );
  });

  it("disables the moves that can't apply at either end", async () => {
    const user = userEvent.setup();
    render(<Harness announce={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Move Iron" }));
    const first = await screen.findByRole("menu");
    for (const name of ["Move Up", "Move to Top"]) {
      expect(within(first).getByRole("menuitem", { name })).toHaveAttribute(
        "aria-disabled",
        "true",
      );
    }
    expect(
      within(first).getByRole("menuitem", { name: "Move Down" }),
    ).not.toHaveAttribute("aria-disabled", "true");
    await user.keyboard("[Escape]");

    await user.click(screen.getByRole("button", { name: "Move Heart" }));
    const last = await screen.findByRole("menu");
    for (const name of ["Move Down", "Move to Bottom"]) {
      expect(within(last).getByRole("menuitem", { name })).toHaveAttribute(
        "aria-disabled",
        "true",
      );
    }
  });

  it("opens the menu on Enter, and not after a Space keyboard drag", async () => {
    const user = userEvent.setup();
    render(<Harness announce={vi.fn()} />);

    const handle = screen.getByRole("button", { name: "Move Edge" });
    act(() => handle.focus());
    await user.keyboard("[Space]");
    await user.keyboard("[Escape]");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    await user.keyboard("[Enter]");
    expect(await screen.findByRole("menu")).toBeInTheDocument();
  });
});
