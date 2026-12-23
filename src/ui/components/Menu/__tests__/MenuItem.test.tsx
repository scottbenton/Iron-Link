import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Menu } from "../Menu";
import { MenuContent } from "../MenuContent";
import { MenuItem } from "../MenuItem";
import { MenuTrigger } from "../MenuTrigger";

describe("MenuItem", () => {
  it("is named by its label and described by its description and shortcut", async () => {
    render(
      <Menu open>
        <MenuTrigger>Vow Actions</MenuTrigger>
        <MenuContent>
          <MenuItem
            description="Makes a copy of the vow"
            shortcut="Ctrl D"
            keyShortcuts="Control+D"
          >
            Duplicate
          </MenuItem>
        </MenuContent>
      </Menu>,
    );
    const item = await screen.findByRole("menuitem", { name: "Duplicate" });
    expect(item).toHaveAccessibleDescription("Makes a copy of the vow Ctrl D");
    expect(item).toHaveAttribute("aria-keyshortcuts", "Control+D");
  });
});
