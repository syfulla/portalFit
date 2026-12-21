import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Header } from "./Header";
import { APP_NAME, PRIVACY_BADGE_TEXT } from "@/lib/constants";

describe("Header", () => {
  it("renders app name, privacy badge, and preset navigation links", () => {
    render(<Header activeSlug="passport-photo-resizer" />);
    expect(screen.getByText(APP_NAME)).toBeInTheDocument();
    expect(screen.getByText(PRIVACY_BADGE_TEXT)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Passport 600×600" })
    ).toHaveAttribute("href", "/passport-photo-resizer");
  });
});
