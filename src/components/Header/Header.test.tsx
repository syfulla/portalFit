import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Header } from "./Header";
import { APP_NAME, PRIVACY_BADGE_TEXT } from "@/lib/constants";

describe("Header", () => {
  it("renders app name and 100% in-browser privacy badge", () => {
    render(<Header />);
    expect(screen.getByRole("heading", { name: APP_NAME })).toBeInTheDocument();
    expect(screen.getByText(PRIVACY_BADGE_TEXT)).toBeInTheDocument();
  });
});
