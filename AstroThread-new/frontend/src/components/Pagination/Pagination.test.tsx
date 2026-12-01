import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { Pagination } from "./Pagination";

afterEach(() => {
  cleanup();
});

describe("Pagination", () => {
  it("does not render when pageCount is 1", () => {
    const { container } = render(
      <Pagination currentPage={1} pageCount={1} onPageChange={vi.fn()} />
    );

    expect(container.firstChild).toBeNull();
  });

  it("does not render when pageCount is 0", () => {
    const { container } = render(
      <Pagination currentPage={1} pageCount={0} onPageChange={vi.fn()} />
    );

    expect(container.firstChild).toBeNull();
  });

  it("renders the navigation with the default label", () => {
    render(
      <Pagination currentPage={2} pageCount={5} onPageChange={vi.fn()} />
    );

    expect(screen.getByRole("navigation", { name: "Pages" })).toBeInTheDocument();
  });

  it("uses a custom navigation label", () => {
    render(
      <Pagination
        currentPage={2}
        pageCount={5}
        onPageChange={vi.fn()}
        label="Search results pages"
      />
    );

    expect(
      screen.getByRole("navigation", { name: "Search results pages" })
    ).toBeInTheDocument();
  });

  it("renders the visible page numbers", () => {
    render(
      <Pagination currentPage={3} pageCount={5} onPageChange={vi.fn()} />
    );

    expect(screen.getByRole("button", { name: "Page 1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 2" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 3" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 4" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 5" })).toBeInTheDocument();
  });

  it("marks the current page", () => {
    render(
      <Pagination currentPage={3} pageCount={5} onPageChange={vi.fn()} />
    );

    expect(screen.getByRole("button", { name: "Page 3" })).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("disables the Previous button on the first page", () => {
    render(
      <Pagination currentPage={1} pageCount={5} onPageChange={vi.fn()} />
    );

    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
  });

  it("disables the Next button on the last page", () => {
    render(
      <Pagination currentPage={5} pageCount={5} onPageChange={vi.fn()} />
    );

    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });

  it("calls onPageChange with the previous page", () => {
    const onPageChange = vi.fn();

    render(
      <Pagination currentPage={3} pageCount={5} onPageChange={onPageChange} />
    );

    fireEvent.click(screen.getByRole("button", { name: "Previous" }));

    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("calls onPageChange with the next page", () => {
    const onPageChange = vi.fn();

    render(
      <Pagination currentPage={3} pageCount={5} onPageChange={onPageChange} />
    );

    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(onPageChange).toHaveBeenCalledWith(4);
  });
});
