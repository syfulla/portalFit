import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PresetGrid } from "./PresetGrid";
import { PORTAL_PRESETS } from "@/lib/constants";

describe("PresetGrid", () => {
  it("renders all presets and calls onApplyPreset on click", () => {
    const onApplyPreset = vi.fn();
    render(
      <PresetGrid activePresetId="pdf-500kb" onApplyPreset={onApplyPreset} />
    );

    for (const preset of PORTAL_PRESETS) {
      expect(screen.getByText(preset.label)).toBeInTheDocument();
    }

    fireEvent.click(screen.getByText("Passport Photo"));
    expect(onApplyPreset).toHaveBeenCalledTimes(1);
    expect(onApplyPreset).toHaveBeenCalledWith(
      PORTAL_PRESETS.find((p) => p.id === "passport-600")
    );
  });
});
