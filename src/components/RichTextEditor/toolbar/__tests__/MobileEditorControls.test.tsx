import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { SecretsToolbarState } from "components/RichTextEditor/richTextToolbar";

import { Toolbar } from "ui/components/Toolbar";

import { TestWrapper } from "tests/TestWrapper";

import { MobileEditorControls } from "../MobileEditorControls";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

// jsdom lays nothing out; ProseMirror asks for rects when it scrolls.
const noRects = Object.assign([], {
  item: () => null,
}) as unknown as DOMRectList;
Range.prototype.getClientRects = () => noRects;
Range.prototype.getBoundingClientRect = () => new DOMRect();
Element.prototype.getClientRects = () => noRects;

let editor: Editor | undefined;

afterEach(() => {
  editor?.destroy();
  editor = undefined;
});

function setup(options: { editable?: boolean; secrets?: boolean } = {}) {
  const { editable = true } = options;
  editor = new Editor({
    extensions: [StarterKit],
    content: "<p>Text</p>",
    editable,
  });
  const current = editor;
  const secrets: SecretsToolbarState | undefined = options.secrets
    ? {
        inSecret: false,
        canInsert: true,
        insertSecret: vi.fn(),
        canMakeSecret: false,
        makeSecret: vi.fn(),
        uploadImage: vi.fn(),
      }
    : undefined;
  const ui = () => (
    <TestWrapper>
      <Toolbar aria-label="Formatting">
        <MobileEditorControls
          editor={current}
          upload={vi.fn()}
          secrets={secrets}
        />
      </Toolbar>
    </TestWrapper>
  );
  const view = render(ui());
  return { editor: current, rerender: () => view.rerender(ui()) };
}

function rowButtons() {
  const toolbar = screen.getByRole("toolbar", { name: "Formatting" });
  return within(toolbar)
    .getAllByRole("button")
    .map((button) => button.getAttribute("aria-label"));
}

describe("MobileEditorControls", () => {
  it("keeps the phone bar to one row of the most used controls", () => {
    setup();
    expect(rowButtons()).toEqual([
      "Bold",
      "Italic",
      "Bulleted List",
      "Upload Image",
      "More formatting",
    ]);
  });

  it("adds a Guide's secret controls to the row", () => {
    setup({ secrets: true });
    expect(rowButtons()).toContain("Insert secret");
  });

  it("offers a reader only what secrets allow", () => {
    setup({ editable: false, secrets: true });
    expect(rowButtons()).toEqual(["Insert secret"]);
  });

  it("keeps the rest of the formatting in its menu", async () => {
    const user = userEvent.setup();
    const { editor, rerender } = setup();
    act(() => {
      editor.commands.focus();
      editor.commands.selectAll();
    });

    await user.click(screen.getByRole("button", { name: "More formatting" }));
    const menu = await screen.findByRole("menu");
    for (const name of ["Normal Text", "Heading 1", "Heading 2", "Heading 3"]) {
      expect(
        within(menu).getByRole("menuitemradio", { name }),
      ).toBeInTheDocument();
    }
    for (const name of ["Outdent", "Indent", "Horizontal Line"]) {
      expect(within(menu).getByRole("menuitem", { name })).toBeInTheDocument();
    }
    await user.click(
      within(menu).getByRole("menuitemcheckbox", { name: "Strikethrough" }),
    );
    expect(editor.getHTML()).toBe("<p><s>Text</s></p>");

    rerender();
    await user.click(screen.getByRole("button", { name: "More formatting" }));
    await user.click(
      await screen.findByRole("menuitemradio", { name: "Heading 2" }),
    );
    expect(editor.getHTML()).toBe("<h2><s>Text</s></h2>");
  });
});
