import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { FaqAccordion, SeoInfoSection } from "./SeoInfoSection";

describe("SeoInfoSection & FaqAccordion", () => {
  it("renders portal overview and FAQ accordion items", () => {
    render(
      <>
        <SeoInfoSection />
        <FaqAccordion />
      </>
    );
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
