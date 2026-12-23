import type { Datasworn } from "@datasworn-community/core";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AnnouncerProvider } from "../../../components/Announcer";
import { starforgedRules } from "../../../docs/fixtures/datasworn";
import { AssetPickerDialog } from "../AssetPickerDialog";

const collections: Record<string, Datasworn.AssetCollection> =
  starforgedRules.assets;
const companions = Object.values(collections).find(
  (collection) => collection.name === "Companion Assets",
)!;
const groups = [
  {
    id: companions._id,
    name: companions.name,
    assets: Object.values(companions.contents ?? {}),
  },
];

describe("AssetPickerDialog", () => {
  // jsdom measures the dialog at 0px, so the list and the card take turns.
  it("keeps focus on the Back button and the viewed row as they take turns", async () => {
    const user = userEvent.setup();
    render(
      <AnnouncerProvider announce={vi.fn()}>
        <AssetPickerDialog
          open
          onClose={vi.fn()}
          groups={groups}
          onAdd={vi.fn()}
        />
      </AnnouncerProvider>,
    );
    await user.click(screen.getByRole("button", { name: /^Companion Assets/ }));
    await user.click(screen.getByRole("button", { name: /^Banshee/ }));
    const back = screen.getByRole("button", { name: "Assets" });
    expect(back).toHaveFocus();
    await user.click(back);
    expect(screen.getByRole("button", { name: /^Banshee/ })).toHaveFocus();
  });
});
