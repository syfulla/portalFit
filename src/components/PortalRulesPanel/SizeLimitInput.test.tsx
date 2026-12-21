import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SizeLimitInput } from "./SizeLimitInput";

describe("SizeLimitInput", () => {
  it("renders label, updates numeric value, and toggles KB/MB unit", () => {
    const onValueChange = vi.fn();
    const onUnitChange = vi.fn();

    render(
      <SizeLimitInput
        id="test-size"
        label="Maximum File Size"
        value="500"
        onValueChange={onValueChange}
        unit="KB"
        onUnitChange={onUnitChange}
      />
    );

    const input = screen.getByLabelText("Maximum File Size");
    expect(input).toHaveValue(500);

    fireEvent.change(input, { target: { value: "250" } });
    expect(onValueChange).toHaveBeenCalledWith("250");

    fireEvent.click(screen.getByRole("button", { name: "MB" }));
    expect(onUnitChange).toHaveBeenCalledWith("MB");
  });
});
