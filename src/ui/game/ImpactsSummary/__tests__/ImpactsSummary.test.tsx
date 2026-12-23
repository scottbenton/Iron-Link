import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { TFunction } from "i18next";
import { describe, expect, it, vi } from "vitest";

import { getImpactsChecklistWording } from "../../ImpactsChecklist";
import { ImpactsSummary } from "../ImpactsSummary";
import { getImpactsSummaryWording } from "../impactsSummaryStrings";

// jsdom has no PointerEvent; Base UI's checkbox dispatches one on click.
if (!("PointerEvent" in window)) {
  Object.assign(window, { PointerEvent: MouseEvent });
}

const groups = [
  {
    key: "misfortunes",
    label: "misfortunes",
    impacts: [
      { key: "wounded", label: "wounded" },
      { key: "shaken", label: "shaken" },
    ],
  },
];

describe("ImpactsSummary", () => {
  it("lists marked impacts, or None", () => {
    const { rerender } = render(
      <ImpactsSummary groups={groups} value={{ wounded: true }} />,
    );
    expect(
      screen.getByRole("list", { name: "Active Impacts" }),
    ).toHaveTextContent("Wounded");
    expect(screen.queryByRole("button", { name: "Edit Impacts" })).toBeNull();
    rerender(<ImpactsSummary groups={groups} value={{}} />);
    expect(screen.getByText("None")).toBeInTheDocument();
  });

  it("saves each tick at once and closes with Done", async () => {
    const user = userEvent.setup();
    const onImpactChange = vi.fn();
    render(
      <ImpactsSummary
        groups={groups}
        value={{ wounded: true }}
        onImpactChange={onImpactChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Edit Impacts" }));
    const shaken = screen.getByRole("checkbox", { name: "Shaken" });
    await user.click(shaken);
    expect(onImpactChange).toHaveBeenCalledWith("shaken", true);
    // Enter on a checkbox does not close the dialog: it is not a form.
    shaken.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("reverts a failed tick and keeps the error", async () => {
    const user = userEvent.setup();
    render(
      <ImpactsSummary
        groups={groups}
        value={{}}
        onImpactChange={() => Promise.reject(new Error("offline"))}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Edit Impacts" }));
    await user.click(screen.getByRole("checkbox", { name: "Wounded" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Wounded could not be saved",
    );
    expect(screen.getByRole("checkbox", { name: "Wounded" })).not.toBeChecked();
  });

  it("heads what is marked with Impacts, in a band or plain", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <ImpactsSummary
        groups={groups}
        value={{ wounded: true }}
        onImpactChange={() => {}}
      />,
    );
    const heading = screen.getByRole("heading", { level: 3, name: "Impacts" });
    expect(heading.closest("[data-variant]")).toHaveAttribute(
      "data-variant",
      "band",
    );
    // The list's name is for screen readers; nothing else labels it.
    expect(screen.queryByText("Active Impacts")).toBeNull();
    expect(
      screen.getByRole("list", { name: "Active Impacts" }),
    ).toHaveTextContent("Wounded");
    await user.click(screen.getByRole("button", { name: "Edit Impacts" }));
    expect(
      screen.getByRole("dialog", { name: "Edit Impacts" }),
    ).toBeInTheDocument();
    unmount();

    render(
      <ImpactsSummary
        groups={groups}
        value={{ wounded: true }}
        headingVariant="plain"
        headingAs="h4"
      />,
    );
    expect(
      screen
        .getByRole("heading", { level: 4, name: "Impacts" })
        .closest("[data-variant]"),
    ).toHaveAttribute("data-variant", "plain");
  });

  // Where the row wraps is CSS; the browser checks measure it.
  it("puts Edit on the marked impacts' row, after them", () => {
    const { unmount } = render(
      <ImpactsSummary
        groups={groups}
        value={{ wounded: true }}
        onImpactChange={() => {}}
      />,
    );
    const edit = screen.getByRole("button", { name: "Edit Impacts" });
    const list = screen.getByRole("list", { name: "Active Impacts" });
    expect(
      screen
        .getByRole("heading", { name: "Impacts" })
        .closest("[data-variant]"),
    ).not.toContainElement(edit);
    expect(list).not.toContainElement(edit);
    expect(edit.parentElement).toBe(list.parentElement);
    expect(list.nextElementSibling).toBe(edit);
    unmount();

    render(
      <ImpactsSummary groups={groups} value={{}} onImpactChange={() => {}} />,
    );
    expect(screen.getByText("None").nextElementSibling).toBe(
      screen.getByRole("button", { name: "Edit Impacts" }),
    );
  });

  it("titles its heading with the checklist's own words", () => {
    // Answers with the key, so equal titles mean one key.
    const keyOf = ((key: string) => key) as unknown as TFunction;
    for (const wording of ["ironsworn", "starforged"] as const) {
      expect(getImpactsSummaryWording(keyOf, wording).title).toBe(
        getImpactsChecklistWording(keyOf, wording).title,
      );
    }
  });

  it("says Debilities for Ironsworn", () => {
    render(
      <ImpactsSummary
        groups={groups}
        value={{}}
        wording="ironsworn"
        onImpactChange={() => {}}
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Debilities" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Edit Debilities" }),
    ).toBeInTheDocument();
  });
});
