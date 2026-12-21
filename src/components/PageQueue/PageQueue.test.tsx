import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PageQueue } from "./PageQueue";
import { makeQueueItem } from "../../../tests/fixtures";

describe("PageQueue", () => {
  it("renders nothing when queue is empty", () => {
    const { container } = render(
      <PageQueue
        items={[]}
        onMove={vi.fn()}
        onRotate={vi.fn()}
        onToggleCleanScan={vi.fn()}
        onOpenCrop={vi.fn()}
        onDelete={vi.fn()}
        onClearAll={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders items, swaps dimensions on 90deg rotation, and fires callbacks", () => {
    const onMove = vi.fn();
    const onRotate = vi.fn();
    const onToggleCleanScan = vi.fn();
    const onOpenCrop = vi.fn();
    const onDelete = vi.fn();
    const onClearAll = vi.fn();

    const items = [
      makeQueueItem({ id: "a", sourceName: "first.pdf", rotation: 0 }),
      makeQueueItem({
        id: "b",
        sourceName: "second.jpg",
        sourceType: "image",
        pageIndex: undefined,
        rotation: 90,
        cleanScan: true,
        crop: { x: 0.1, y: 0.1, width: 0.8, height: 0.8 },
      }),
    ];

    render(
      <PageQueue
        items={items}
        onMove={onMove}
        onRotate={onRotate}
        onToggleCleanScan={onToggleCleanScan}
        onOpenCrop={onOpenCrop}
        onDelete={onDelete}
        onClearAll={onClearAll}
      />
    );

    expect(screen.getByText("2 items")).toBeInTheDocument();
    expect(screen.getByText(/1200 × 1600 px/)).toBeInTheDocument();
    expect(
      screen.getByText(/1600 × 1200 px • .* • 90° • Clean Scan • Cropped/)
    ).toBeInTheDocument();

    const moveUpButtons = screen.getAllByTitle("Move up");
    const moveDownButtons = screen.getAllByTitle("Move down");
    expect(moveUpButtons[0]).toBeDisabled();
    expect(moveDownButtons[1]).toBeDisabled();

    fireEvent.click(moveDownButtons[0]);
    expect(onMove).toHaveBeenCalledWith(0, 1);

    fireEvent.click(
      screen.getAllByTitle("Clean Scan (brighten paper & boost text contrast)")[0]
    );
    expect(onToggleCleanScan).toHaveBeenCalledWith("a");

    fireEvent.click(screen.getAllByTitle("Crop")[0]);
    expect(onOpenCrop).toHaveBeenCalledWith("a");

    fireEvent.click(screen.getAllByTitle("Rotate 90° clockwise")[0]);
    expect(onRotate).toHaveBeenCalledWith("a");

    fireEvent.click(screen.getAllByTitle("Remove item")[1]);
    expect(onDelete).toHaveBeenCalledWith("b");

    fireEvent.click(screen.getByText("Clear all"));
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });
});
