import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { Combobox } from "../Combobox";

const options = [
  { value: "a", label: "Aldwych" },
  { value: "b", label: "Bramble Hollow" },
];

function Linked(props: { onCreate: (text: string) => void }) {
  const [value, setValue] = useState<string[]>([]);
  return (
    <>
      <Combobox
        label="Places"
        multiple
        options={options}
        value={value}
        onValueChange={setValue}
        onCreate={props.onCreate}
      />
      <p data-testid="value">{value.join(",")}</p>
      <button type="button">Elsewhere</button>
    </>
  );
}

describe("Combobox", () => {
  it("picks the option a typed name matches exactly on blur, and creates nothing", async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn();
    render(<Linked onCreate={onCreate} />);
    await user.type(
      screen.getByRole("combobox", { name: "Places" }),
      "bramble hollow ",
    );
    await user.click(screen.getByText("Elsewhere"));
    expect(screen.getByTestId("value")).toHaveTextContent("b");
    expect(onCreate).not.toHaveBeenCalled();

    await user.type(screen.getByRole("combobox", { name: "Places" }), "Ald");
    await user.click(screen.getByText("Elsewhere"));
    expect(screen.getByTestId("value")).toHaveTextContent(/^b$/);
    expect(onCreate).not.toHaveBeenCalled();
  });
});
