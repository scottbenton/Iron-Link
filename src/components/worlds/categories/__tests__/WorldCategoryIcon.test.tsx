import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { WorldCategoryIcon } from "../WorldCategoryIcon";
import {
  GROUPS_CATEGORY_ICON_KEY,
  MAP_CATEGORY_ICON_KEY,
  loadCategoryIcons,
} from "../categoryIcons";

describe("WorldCategoryIcon", () => {
  it("renders no placeholder when the user chooses no icon", () => {
    const view = render(<WorldCategoryIcon icon={null} />);
    expect(view.container).toBeEmptyDOMElement();
    view.rerender(<WorldCategoryIcon icon={{ key: null, color: null }} />);
    expect(view.container).toBeEmptyDOMElement();
    view.rerender(
      <WorldCategoryIcon icon={{ key: "UnknownImportedIcon", color: null }} />,
    );
    expect(view.container.querySelector("svg")).not.toBeNull();
  });

  it("renders the curated groups icon directly", () => {
    const view = render(
      <WorldCategoryIcon
        icon={{ key: GROUPS_CATEGORY_ICON_KEY, color: null }}
      />,
    );
    expect(
      view.container.querySelector(
        `[data-category-icon="${GROUPS_CATEGORY_ICON_KEY}"]`,
      ),
    ).not.toBeNull();
    expect(
      view.container.querySelector('[data-category-icon="fallback"]'),
    ).toBeNull();
  });

  it("renders the curated map icon", () => {
    const view = render(
      <WorldCategoryIcon icon={{ key: MAP_CATEGORY_ICON_KEY, color: null }} />,
    );
    expect(
      view.container.querySelector(
        `[data-category-icon="${MAP_CATEGORY_ICON_KEY}"]`,
      ),
    ).not.toBeNull();
  });

  it("renders a game icon immediately once the icon set has loaded", async () => {
    await loadCategoryIcons();
    const view = render(
      <WorldCategoryIcon icon={{ key: "GiWorld", color: null }} />,
    );
    // No placeholder frame: a remounted icon must not flicker.
    expect(
      view.container.querySelector('[data-category-icon="fallback"]'),
    ).toBeNull();
    expect(view.container.querySelector("svg")).not.toBeNull();
  });
});
