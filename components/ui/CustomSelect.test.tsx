import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { CustomSelect } from "./CustomSelect";

const options = [
  { value: "featured", label: "Featured" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
] as const;

function Harness() {
  const [value, setValue] = useState<(typeof options)[number]["value"]>("featured");
  return <CustomSelect label="Sort" onChange={setValue} options={options} value={value} />;
}

describe("CustomSelect", () => {
  it("用键盘打开、移动到末项并确认选择", async () => {
    render(<Harness />);
    const trigger = screen.getByRole("combobox", { name: "Sort" });

    fireEvent.keyDown(trigger, { key: "End" });
    expect(screen.getByRole("listbox", { name: "Sort" })).toBeInTheDocument();

    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(trigger).toHaveTextContent("Price: high to low");
    await waitFor(() => expect(screen.queryByRole("listbox", { name: "Sort" })).not.toBeInTheDocument());
  });

  it("Escape 关闭菜单并把焦点留在触发器", async () => {
    render(<Harness />);
    const trigger = screen.getByRole("combobox", { name: "Sort" });

    fireEvent.click(trigger);
    fireEvent.keyDown(trigger, { key: "Escape" });

    await waitFor(() => expect(screen.queryByRole("listbox", { name: "Sort" })).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });
});
