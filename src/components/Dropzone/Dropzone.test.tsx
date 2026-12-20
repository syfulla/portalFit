import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Dropzone } from "./Dropzone";

describe("Dropzone", () => {
  it("calls onFilesSelected when files are chosen via input", () => {
    const onFilesSelected = vi.fn();
    const { container } = render(
      <Dropzone onFilesSelected={onFilesSelected} isProcessing={false} />
    );

    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const file = new File(["hello"], "photo.jpg", { type: "image/jpeg" });

    fireEvent.change(input, { target: { files: [file] } });
    expect(onFilesSelected).toHaveBeenCalledTimes(1);
    expect(onFilesSelected).toHaveBeenCalledWith([file]);
  });

  it("shows statusMessage and disables file input when processing", () => {
    const { container } = render(
      <Dropzone
        onFilesSelected={vi.fn()}
        isProcessing={true}
        statusMessage="Extracting page 2 of 5 from doc.pdf..."
        compact={true}
      />
    );

    expect(
      screen.getByText("Extracting page 2 of 5 from doc.pdf...")
    ).toBeInTheDocument();
    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    expect(input).toBeDisabled();
  });
});
