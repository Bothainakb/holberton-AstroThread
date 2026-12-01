import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
afterEach(() => {
  cleanup();
});
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { SiteFooter } from "./SiteFooter";

describe("SiteFooter", () => {
  it("renders the footer", () => {
    const { container } = render(<SiteFooter />);

    expect(container.querySelector("footer")).toBeInTheDocument();
  });

  it("renders the default note", () => {
    render(<SiteFooter />);

    expect(
      screen.getByText(
        "Searches astronomy and physics papers. Every result links to its original source."
      )
    ).toBeInTheDocument();
  });

  it("renders a custom note", () => {
    render(<SiteFooter note="Explore scientific discoveries." />);

    expect(
      screen.getByText("Explore scientific discoveries.")
    ).toBeInTheDocument();
  });

  it("renders the current year and app name", () => {
    render(<SiteFooter />);

    const currentYear = new Date().getFullYear();

    expect(
      screen.getByText(`© ${currentYear} AstroThread`)
    ).toBeInTheDocument();
  });
});
