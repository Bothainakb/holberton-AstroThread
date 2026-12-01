import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { HomeInfo } from "./HomeInfo";

afterEach(() => {
  cleanup();
  window.history.replaceState({}, "", "/");
});

describe("HomeInfo", () => {
  it("renders the FAQ section with all questions", () => {
    render(<HomeInfo />);

    expect(
      screen.getByRole("heading", {
        name: "Frequently asked questions",
      }),
    ).toBeInTheDocument();

    const questions = [
      "What is AstroThread?",
      "Do I need an account?",
      "Where do the papers and images come from?",
      "How does the AI Research Assistant work?",
      "What is My Thread?",
      "How do I log in? Is there a password?",
      "Is AstroThread free?",
    ];

    questions.forEach((question) => {
      expect(screen.getByText(question)).toBeInTheDocument();
    });
  });

  it("allows FAQ questions to be expanded", () => {
    render(<HomeInfo />);

    const question = screen.getByText("What is AstroThread?");
    const faqItem = question.closest("details");

    expect(faqItem).not.toBeNull();
    expect(faqItem).not.toHaveAttribute("open");

    faqItem?.setAttribute("open", "");

    expect(faqItem).toHaveAttribute("open");
  });

  it("renders the Contact Us section", () => {
    render(<HomeInfo />);

    expect(
      screen.getByRole("heading", { name: "Contact Us" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Have a question, suggestion, or feedback/i),
    ).toBeInTheDocument();
  });

  it("renders the email contact link correctly", () => {
    render(<HomeInfo />);

    expect(
      screen.getByRole("link", {
        name: "bothainaalaadana@gmail.com",
      }),
    ).toHaveAttribute(
      "href",
      "mailto:bothainaalaadana@gmail.com",
    );
  });

  it("renders the GitHub project link correctly", () => {
    render(<HomeInfo />);

    const githubLink = screen.getByRole("link", {
      name: "Bothainakb/holberton-AstroThread",
    });

    expect(githubLink).toHaveAttribute(
      "href",
      "https://github.com/Bothainakb/holberton-AstroThread",
    );

    expect(githubLink).toHaveAttribute("target", "_blank");
  });

  it("renders a link from FAQ to Contact Us", () => {
    render(<HomeInfo />);

    expect(
      screen.getByRole("link", { name: "Contact us" }),
    ).toHaveAttribute("href", "#contact");
  });

  it("renders FAQ and Contact sections with correct IDs", () => {
    const { container } = render(<HomeInfo />);

    expect(container.querySelector("#faq")).toBeInTheDocument();
    expect(container.querySelector("#contact")).toBeInTheDocument();
    expect(container.querySelector("#about")).not.toBeInTheDocument();
  });

  it("scrolls to the section specified in the URL hash", () => {
    const scrollIntoView = vi.fn();

    Element.prototype.scrollIntoView = scrollIntoView;
    window.history.replaceState({}, "", "/#faq");

    render(<HomeInfo />);

    expect(scrollIntoView).toHaveBeenCalled();
  });
});
