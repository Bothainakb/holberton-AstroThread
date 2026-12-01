import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SearchBox } from "./SearchBox";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

afterEach(() => {
  cleanup();
});

describe("SearchBox", () => {
  it("renders the search input", () => {
    render(
      <SearchBox value="" onValueChange={vi.fn()} onSearch={vi.fn()} />
    );

    expect(
      screen.getByRole("searchbox", { name: "Search papers and topics" })
    ).toBeInTheDocument();
  });

  it("uses the default placeholder", () => {
    render(
      <SearchBox value="" onValueChange={vi.fn()} onSearch={vi.fn()} />
    );

    expect(
      screen.getByPlaceholderText("Search papers and topics")
    ).toBeInTheDocument();
  });

  it("renders a custom label and placeholder", () => {
    render(
      <SearchBox
        value=""
        onValueChange={vi.fn()}
        onSearch={vi.fn()}
        label="Find research"
        placeholder="Enter a topic"
      />
    );

    expect(
      screen.getByRole("searchbox", { name: "Find research" })
    ).toBeInTheDocument();

    expect(screen.getByPlaceholderText("Enter a topic")).toBeInTheDocument();
  });

  it("calls onValueChange when the input changes", () => {
    const onValueChange = vi.fn();

    render(
      <SearchBox
        value=""
        onValueChange={onValueChange}
        onSearch={vi.fn()}
      />
    );

    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "Black Holes" },
    });

    expect(onValueChange).toHaveBeenCalledWith("Black Holes");
  });

  it("renders the submit button with the default label", () => {
    render(
      <SearchBox value="" onValueChange={vi.fn()} onSearch={vi.fn()} />
    );

    expect(
      screen.getByRole("button", { name: "Search" })
    ).toBeInTheDocument();
  });

  it("uses a custom submit button label", () => {
    render(
      <SearchBox
        value=""
        onValueChange={vi.fn()}
        onSearch={vi.fn()}
        buttonLabel="Find papers"
      />
    );

    expect(
      screen.getByRole("button", { name: "Find papers" })
    ).toBeInTheDocument();
  });

  it("calls onSearch with the trimmed value", () => {
    const onSearch = vi.fn();

    render(
      <SearchBox
        value="  Black Holes  "
        onValueChange={vi.fn()}
        onSearch={onSearch}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(onSearch).toHaveBeenCalledWith("Black Holes");
  });

  it("does not render the clear button when the value is empty", () => {
    render(
      <SearchBox value="" onValueChange={vi.fn()} onSearch={vi.fn()} />
    );

    expect(
      screen.queryByRole("button", { name: "Clear search" })
    ).not.toBeInTheDocument();
  });

  it("clears the input when the clear button is clicked", () => {
    const onValueChange = vi.fn();

    render(
      <SearchBox
        value="Black Holes"
        onValueChange={onValueChange}
        onSearch={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));

    expect(onValueChange).toHaveBeenCalledWith("");
  });

  it("renders compact size when requested", () => {
    const { container } = render(
      <SearchBox
        value=""
        onValueChange={vi.fn()}
        onSearch={vi.fn()}
        size="compact"
      />
    );

    expect(container.querySelector(".search-box--compact")).toBeInTheDocument();
  });
});
