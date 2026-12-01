import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { EmptyState } from "./EmptyState";

afterEach(() => {
  cleanup();
});

describe("EmptyState", () => {
  it("renders the title", () => {
    render(
      <EmptyState title="No results" description="Try another search." />
    );

    expect(screen.getByText("No results")).toBeInTheDocument();
  });

  it("renders the description", () => {
    render(
      <EmptyState title="No results" description="Try another search." />
    );

    expect(screen.getByText("Try another search.")).toBeInTheDocument();
  });

  it("uses h2 as the default heading level", () => {
    render(
      <EmptyState title="No results" description="Try another search." />
    );

    expect(
      screen.getByRole("heading", { level: 2 })
    ).toBeInTheDocument();
  });

  it("uses h1 when headingLevel is h1", () => {
    render(
      <EmptyState
        title="No results"
        description="Try another search."
        headingLevel="h1"
      />
    );

    expect(
      screen.getByRole("heading", { level: 1 })
    ).toBeInTheDocument();
  });

  it("renders the icon when provided", () => {
    render(
      <EmptyState
        title="No results"
        description="Try another search."
        icon={<span>Search Icon</span>}
      />
    );

    expect(screen.getByText("Search Icon")).toBeInTheDocument();
    expect(screen.getByText("Search Icon").parentElement).toHaveAttribute(
      "aria-hidden",
      "true"
    );
  });

  it("renders actions when provided", () => {
    render(
      <EmptyState
        title="No results"
        description="Try another search."
        actions={<button>Try again</button>}
      />
    );

    expect(
      screen.getByRole("button", { name: "Try again" })
    ).toBeInTheDocument();
  });
});
