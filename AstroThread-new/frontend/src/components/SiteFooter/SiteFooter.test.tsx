
import { afterEach, describe, it, expect } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { SiteFooter } from "./SiteFooter";

afterEach(() => {
  cleanup();
});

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

  it("links to the Landing Page, FAQ page, and email contact", () => {
    render(<SiteFooter />);

    expect(screen.getByRole("link", { name: "About Us" }))
      .toHaveAttribute("href", "/AstroThread-Landing/index.html");

    expect(screen.getByRole("link", { name: "FAQ" }))
      .toHaveAttribute("href", "/info#faq");

    expect(screen.getByRole("link", { name: "Contact" }))
      .toHaveAttribute("href", "mailto:bothainaalaadana@gmail.com");
  });

  it("renders the current year and app name", () => {
    render(<SiteFooter />);

    const currentYear = new Date().getFullYear();

    expect(
      screen.getByText(`© ${currentYear} AstroThread`)
    ).toBeInTheDocument();
  });
});
