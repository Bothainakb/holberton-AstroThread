import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { RecentSearches } from "./RecentSearches";

afterEach(() => {
  cleanup();
});

const sampleSearches = ["Black Holes", "Exoplanets", "Gravitational Waves"];

describe("RecentSearches", () => {
  it("does not render when there are no searches", () => {
    const { container } = render(
      <RecentSearches
        searches={[]}
        onSelect={vi.fn()}
        onRemove={vi.fn()}
        onClear={vi.fn()}
      />
    );

    expect(container.firstChild).toBeNull();
  });

  it("renders all recent searches", () => {
    render(
      <RecentSearches
        searches={sampleSearches}
        onSelect={vi.fn()}
        onRemove={vi.fn()}
        onClear={vi.fn()}
      />
    );

    expect(screen.getByText("Black Holes")).toBeInTheDocument();
    expect(screen.getByText("Exoplanets")).toBeInTheDocument();
    expect(screen.getByText("Gravitational Waves")).toBeInTheDocument();
  });

  it("uses the default title", () => {
    render(
      <RecentSearches
        searches={sampleSearches}
        onSelect={vi.fn()}
        onRemove={vi.fn()}
        onClear={vi.fn()}
      />
    );

    expect(
      screen.getByRole("region", { name: "Recent searches" })
    ).toBeInTheDocument();
  });

  it("renders a custom title", () => {
    render(
      <RecentSearches
        searches={sampleSearches}
        onSelect={vi.fn()}
        onRemove={vi.fn()}
        onClear={vi.fn()}
        title="Your search history"
      />
    );

    expect(
      screen.getByRole("region", { name: "Your search history" })
    ).toBeInTheDocument();
  });

  it("calls onSelect with the selected search", () => {
    const onSelect = vi.fn();

    render(
      <RecentSearches
        searches={sampleSearches}
        onSelect={onSelect}
        onRemove={vi.fn()}
        onClear={vi.fn()}
      />
    );

    fireEvent.click(
        screen.getByRole("button", { name: "Black Holes" })
    );

    expect(onSelect).toHaveBeenCalledWith("Black Holes");
  });

  it("calls onRemove with the selected search", () => {
    const onRemove = vi.fn();

    render(
      <RecentSearches
        searches={sampleSearches}
        onSelect={vi.fn()}
        onRemove={onRemove}
        onClear={vi.fn()}
      />
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Remove “Exoplanets” from recent searches",
      })
    );

    expect(onRemove).toHaveBeenCalledWith("Exoplanets");
  });

  it("calls onClear when Clear all is clicked", () => {
    const onClear = vi.fn();

    render(
      <RecentSearches
        searches={sampleSearches}
        onSelect={vi.fn()}
        onRemove={vi.fn()}
        onClear={onClear}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Clear all" }));

    expect(onClear).toHaveBeenCalledTimes(1);
  });
});
