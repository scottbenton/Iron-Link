import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HeadingOffset } from "ui/components/HeadingOffset";

import { TestWrapper } from "tests/TestWrapper";

import { WorldViewLayout } from "../WorldViewLayout";

describe("WorldViewLayout", () => {
  it("makes the title the page's h1 on the world's own page", () => {
    render(<WorldViewLayout breadcrumbs={null} title="Ironlands" />, {
      wrapper: TestWrapper,
    });
    expect(
      screen.getByRole("heading", { level: 1, name: "Ironlands" }),
    ).toBeInTheDocument();
  });

  it("nests the title under the Notes column in a Notes tab", () => {
    render(
      <HeadingOffset offset={2}>
        <WorldViewLayout breadcrumbs={null} title="Ironlands" />
      </HeadingOffset>,
      { wrapper: TestWrapper },
    );
    expect(
      screen.getByRole("heading", { level: 3, name: "Ironlands" }),
    ).toBeInTheDocument();
  });

  it("puts the breadcrumbs, then the actions, above the content", () => {
    render(
      <WorldViewLayout
        breadcrumbs={<nav aria-label="Breadcrumbs">Ironlands</nav>}
        title="Ironlands"
        actions={{
          start: <button type="button">World settings</button>,
          end: <button type="button">Add category</button>,
        }}
      >
        <p>Content</p>
      </WorldViewLayout>,
      { wrapper: TestWrapper },
    );
    const order = [
      screen.getByRole("navigation", { name: "Breadcrumbs" }),
      screen.getByRole("button", { name: "World settings" }),
      screen.getByRole("button", { name: "Add category" }),
      screen.getByText("Content"),
    ];
    order.slice(1).forEach((element, index) => {
      expect(
        order[index].compareDocumentPosition(element) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });
  });
});
