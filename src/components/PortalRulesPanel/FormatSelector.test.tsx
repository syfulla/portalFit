import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FormatSelector } from "./FormatSelector";

describe("FormatSelector", () => {
  it("calls onFormatChange when toggling PDF and JPG", () => {
    const onFormatChange = vi.fn();
    render(
      <FormatSelector
        format="pdf"
        onFormatChange={onFormatChange}
        itemCount={1}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "JPG" }));
    expect(onFormatChange).toHaveBeenCalledWith("jpg");
  });

  it("shows multi-item warning when JPG is selected with multiple items", () => {
    render(
      <FormatSelector format="jpg" onFormatChange={vi.fn()} itemCount={3} />
    );

    expect(
      screen.getByText(/JPG outputs only the first item in your queue/i)
    ).toBeInTheDocument();
  });
});
