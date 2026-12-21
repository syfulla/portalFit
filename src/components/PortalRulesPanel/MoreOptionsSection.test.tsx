import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MoreOptionsSection } from "./MoreOptionsSection";

describe("MoreOptionsSection", () => {
  it("expands to show 2-on-1 for PDF and exact dimensions for JPG", () => {
    const onTwoOnOneChange = vi.fn();
    const onTargetWidthPxChange = vi.fn();
    const onToggleMinSize = vi.fn();

    const { rerender } = render(
      <MoreOptionsSection
        format="pdf"
        twoOnOne={false}
        onTwoOnOneChange={onTwoOnOneChange}
        targetWidthPx=""
        onTargetWidthPxChange={onTargetWidthPxChange}
        targetHeightPx=""
        onTargetHeightPxChange={vi.fn()}
        showMinSize={false}
        onToggleMinSize={onToggleMinSize}
        minSizeValue=""
        onMinSizeValueChange={vi.fn()}
        minSizeUnit="KB"
        onMinSizeUnitChange={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /More options/i }));

    const twoOnOneCheckbox = screen.getByRole("checkbox");
    fireEvent.click(twoOnOneCheckbox);
    expect(onTwoOnOneChange).toHaveBeenCalledWith(true);

    rerender(
      <MoreOptionsSection
        format="jpg"
        twoOnOne={false}
        onTwoOnOneChange={onTwoOnOneChange}
        targetWidthPx="600"
        onTargetWidthPxChange={onTargetWidthPxChange}
        targetHeightPx="600"
        onTargetHeightPxChange={vi.fn()}
        showMinSize={true}
        onToggleMinSize={onToggleMinSize}
        minSizeValue="50"
        onMinSizeValueChange={vi.fn()}
        minSizeUnit="KB"
        onMinSizeUnitChange={vi.fn()}
      />
    );

    expect(screen.getByLabelText("Width in pixels")).toHaveValue(600);
    expect(screen.getByPlaceholderText("Min size (optional)")).toHaveValue(50);
  });
});
