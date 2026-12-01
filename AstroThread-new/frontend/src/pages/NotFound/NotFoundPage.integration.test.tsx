import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import type { ReactNode } from "react";

import { NotFoundPage } from "./NotFoundPage";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
}));

vi.mock("../../lib/router", () => ({
  navigate: mocks.navigate,
  routes: {
    home: "/",
    search: "/search",
  },
}));

vi.mock("../../components/SiteHeader/SiteHeader", () => ({
  SiteHeader: ({ search }: { search?: ReactNode }) => (
    <header>
      <span>Site Header</span>
      {search}
    </header>
  ),
}));

vi.mock("../../components/SiteFooter/SiteFooter", () => ({
  SiteFooter: () => <footer>Site Footer</footer>,
}));

vi.mock("../../components/SearchBox/SearchBox", () => ({
  SearchBox: ({
    value,
    onValueChange,
    onSearch,
  }: {
    value: string;
    onValueChange: (value: string) => void;
    onSearch: (value: string) => void;
  }) => (
    <div>
      <input
        aria-label="Search"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
      />
      <button onClick={() => onSearch(value)}>Search</button>
    </div>
  ),
}));

vi.mock("../../components/PopularTopics/PopularTopics", () => ({
  PopularTopics: ({
    title,
    onTopicSelect,
  }: {
    title: string;
    onTopicSelect: (topic: { query: string }) => void;
  }) => (
    <section>
      <h2>{title}</h2>
      <button onClick={() => onTopicSelect({ query: "Black Holes" })}>
        Black Holes
      </button>
    </section>
  ),
}));

describe("NotFoundPage integration", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("renders the 404 page content", () => {
    render(<NotFoundPage />);

    expect(screen.getByText("404")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Page not found" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        /The page you’re looking for doesn’t exist or may have moved/,
      ),
    ).toBeInTheDocument();
  });

  it("renders the header and footer", () => {
    render(<NotFoundPage />);

    expect(screen.getByText("Site Header")).toBeInTheDocument();
    expect(screen.getByText("Site Footer")).toBeInTheDocument();
  });

  it("renders navigation links", () => {
    render(<NotFoundPage />);

    expect(
      screen.getByRole("link", { name: "Go to home" }),
    ).toHaveAttribute("href", "/");

    expect(
      screen.getByRole("link", { name: "Start a search" }),
    ).toHaveAttribute("href", "/search");
  });

  it("updates the document title", () => {
    render(<NotFoundPage />);

    expect(document.title).toBe("Page not found | AstroThread");
  });

  it("searches for a topic entered in the search box", () => {
    render(<NotFoundPage />);

    fireEvent.change(screen.getByLabelText("Search"), {
      target: { value: "Black Holes" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(mocks.navigate).toHaveBeenCalledWith(
      "/search?q=Black+Holes",
    );
  });

  it("trims whitespace before searching", () => {
    render(<NotFoundPage />);

    fireEvent.change(screen.getByLabelText("Search"), {
      target: { value: "  Exoplanets  " },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(mocks.navigate).toHaveBeenCalledWith(
      "/search?q=Exoplanets",
    );
  });

  it("does not navigate when the search query is empty", () => {
    render(<NotFoundPage />);

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it("does not navigate when the search query contains only spaces", () => {
    render(<NotFoundPage />);

    fireEvent.change(screen.getByLabelText("Search"), {
      target: { value: "   " },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it("searches when a popular topic is selected", () => {
    render(<NotFoundPage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Black Holes" }),
    );

    expect(mocks.navigate).toHaveBeenCalledWith(
      "/search?q=Black+Holes",
    );
  });
});
