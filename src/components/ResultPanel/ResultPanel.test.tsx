import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ResultPanel } from "./ResultPanel";
import { makeResult } from "../../../tests/fixtures";

describe("ResultPanel", () => {
  it("displays Fits limit badge, PDF preview, and calls onDownload", () => {
    const onDownload = vi.fn();
    render(<ResultPanel result={makeResult()} onDownload={onDownload} />);

    expect(screen.getByText("Fits limit")).toBeInTheDocument();
    expect(screen.getByTitle("Compressed PDF preview")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Download PDF/i }));
    expect(onDownload).toHaveBeenCalledTimes(1);
  });

  it("displays Over limit and Below min warnings and JPG preview when applicable", () => {
    const { rerender } = render(
      <ResultPanel
        result={makeResult({
          format: "jpg",
          exceededMaxWarning: true,
          bytes: 250 * 1024,
        })}
        onDownload={vi.fn()}
      />
    );

    expect(screen.getByText("Over limit")).toBeInTheDocument();
    expect(screen.getByAltText("Compressed JPG preview")).toBeInTheDocument();

    rerender(
      <ResultPanel
        result={makeResult({
          belowMinWarning: true,
          targetMinBytes: 100 * 1024,
          bytes: 40 * 1024,
        })}
        onDownload={vi.fn()}
      />
    );

    expect(screen.getByText("Below min")).toBeInTheDocument();
  });
});
