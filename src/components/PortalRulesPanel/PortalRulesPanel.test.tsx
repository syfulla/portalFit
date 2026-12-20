import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PortalRulesPanel } from "./PortalRulesPanel";

describe("PortalRulesPanel", () => {
  it("disables Fit & Compress when queue is empty and enables it when items exist", () => {
    const onCompress = vi.fn();
    const { rerender } = render(
      <PortalRulesPanel
        format="pdf"
        onFormatChange={vi.fn()}
        maxSizeValue="500"
        onMaxSizeValueChange={vi.fn()}
        maxSizeUnit="KB"
        onMaxSizeUnitChange={vi.fn()}
        showMinSize={false}
        onToggleMinSize={vi.fn()}
        minSizeValue=""
        onMinSizeValueChange={vi.fn()}
        minSizeUnit="KB"
        onMinSizeUnitChange={vi.fn()}
        itemCount={0}
        totalQueueBytes={0}
        isCompressing={false}
        isIngesting={false}
        compressMessage={null}
        onCompress={onCompress}
      />
    );

    expect(
      screen.getByRole("button", { name: /Fit & Compress/i })
    ).toBeDisabled();

    rerender(
      <PortalRulesPanel
        format="jpg"
        onFormatChange={vi.fn()}
        maxSizeValue="200"
        onMaxSizeValueChange={vi.fn()}
        maxSizeUnit="KB"
        onMaxSizeUnitChange={vi.fn()}
        showMinSize={true}
        onToggleMinSize={vi.fn()}
        minSizeValue="50"
        onMinSizeValueChange={vi.fn()}
        minSizeUnit="KB"
        onMinSizeUnitChange={vi.fn()}
        itemCount={3}
        totalQueueBytes={1024 * 1024}
        isCompressing={false}
        isIngesting={false}
        compressMessage={null}
        onCompress={onCompress}
      />
    );

    expect(
      screen.getByText(/JPG outputs only the first item in your queue/i)
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Min size (optional)")).toHaveValue(50);

    const cta = screen.getByRole("button", { name: /Fit & Compress/i });
    expect(cta).toBeEnabled();
    fireEvent.click(cta);
    expect(onCompress).toHaveBeenCalledTimes(1);
  });
});
