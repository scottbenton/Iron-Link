import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Toolbar } from "../Toolbar";
import { ToolbarButton } from "../ToolbarButton";

describe("ToolbarButton", () => {
  // The other options only size the button, so they must stay out of its name.
  it("is named by its label alone when it reserves room for other labels", () => {
    render(
      <Toolbar aria-label="Formatting">
        <ToolbarButton
          label="Heading 1"
          showLabel
          icon={<svg />}
          labelOptions={["Normal Text", "Heading 1", "Heading 2"]}
        />
      </Toolbar>,
    );
    expect(screen.getByRole("button")).toHaveAccessibleName("Heading 1");
  });
});
