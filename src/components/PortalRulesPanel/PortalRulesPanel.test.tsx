import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PortalRulesPanel } from "./PortalRulesPanel";

describe("PortalRulesPanel", () => {
  it("disables Fit & Compress when empty, applies presets, and toggles More options", () => {
    const onCompress = vi.fn();
    const onApplyPreset = vi.fn();
    const onTwoOnOneChange = vi.fn();

    const { rerender } = render(
      <PortalRulesPanel
        activePresetId={null}
        onApplyPreset={onApplyPreset}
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
        targetWidthPx=""
        onTargetWidthPxChange={vi.fn()}
        targetHeightPx=""
        onTargetHeightPxChange={vi.fn()}
        twoOnOne={false}
        onTwoOnOneChange={onTwoOnOneChange}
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

    fireEvent.click(screen.getByText("Passport Photo"));
    expect(onApplyPreset).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: /More options/i }));
    expect(
      screen.getByText(/2-on-1 Page Layout \(ID Front \+ Back\)/i)
    ).toBeInTheDocument();

    rerender(
      <PortalRulesPanel
        hidePresets={true}
        activePresetId="passport-600"
        onApplyPreset={onApplyPreset}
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
        targetWidthPx="600"
        onTargetWidthPxChange={vi.fn()}
        targetHeightPx="600"
        onTargetHeightPxChange={vi.fn()}
        twoOnOne={false}
        onTwoOnOneChange={onTwoOnOneChange}
        itemCount={3}
        totalQueueBytes={1024 * 1024}
        isCompressing={false}
        isIngesting={false}
        compressMessage={null}
        onCompress={onCompress}
      />
    );

    expect(screen.queryByText("Quick Presets")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Width in pixels")).toHaveValue(600);
    expect(screen.getByLabelText("Height in pixels")).toHaveValue(600);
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
