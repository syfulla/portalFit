import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CropModal } from "./CropModal";
import { makeQueueItem } from "../../../tests/fixtures";

describe("CropModal", () => {
  it("applies preset crop and calls onSave and onClose", () => {
    const onSave = vi.fn();
    const onClose = vi.fn();

    render(
      <CropModal
        item={makeQueueItem({ id: "crop-1", width: 1000, height: 1000 })}
        onSave={onSave}
        onClose={onClose}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Trim 5%" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply Crop" }));

    expect(onSave).toHaveBeenCalledWith("crop-1", {
      x: 0.05,
      y: 0.05,
      width: 0.9,
      height: 0.9,
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("clears crop when Full / Reset is applied", () => {
    const onSave = vi.fn();
    const onClose = vi.fn();

    render(
      <CropModal
        item={makeQueueItem({
          id: "crop-2",
          crop: { x: 0.1, y: 0.1, width: 0.8, height: 0.8 },
        })}
        onSave={onSave}
        onClose={onClose}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply Crop" }));

    expect(onSave).toHaveBeenCalledWith("crop-2", undefined);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
