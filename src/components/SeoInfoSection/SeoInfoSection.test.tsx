import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { SeoInfoSection } from "./SeoInfoSection";

describe("SeoInfoSection", () => {
  it("renders portal overview and FAQ accordion items", () => {
    render(<SeoInfoSection />);
    expect(
      screen.getByRole("heading", {
        name: /Built for Strict Government, Visa, University & Job Portals/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Frequently Asked Questions/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Do my files ever leave my device?")
    ).toBeInTheDocument();
  });
});
