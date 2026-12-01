import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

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
  SiteHeader: ({ search }: { search: React.ReactNode }) => (
    <header>{search}</header>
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
    <div>
      <h2>{title}</h2>
      <button onClick={() => onTopicSelect({ query: "Black Holes" })}>
        Black Holes
      </button>
    </div>
  ),
}));

describe("NotFoundPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders the 404 page", () => {
    render(<NotFoundPage />);

    expect(screen.getByText("404")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Page not found" })
    ).toBeInTheDocument();
  });

  it("renders the page not found message", () => {
    render(<NotFoundPage />);

    expect(
      screen.getByText(
        /The page you’re looking for doesn’t exist or may have moved/
      )
    ).toBeInTheDocument();
  });

  it("renders the home link", () => {
    render(<NotFoundPage />);

    expect(
      screen.getByRole("link", { name: "Go to home" })
    ).toHaveAttribute("href", "/");
  });

  it("renders the search link", () => {
    render(<NotFoundPage />);

    expect(
      screen.getByRole("link", { name: "Start a search" })
    ).toHaveAttribute("href", "/search");
  });

  it("updates the document title", () => {
    render(<NotFoundPage />);

    expect(document.title).toBe("Page not found | AstroThread");
  });

  it("navigates to search when a topic is selected", () => {
    render(<NotFoundPage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Black Holes" })
    );

    expect(mocks.navigate).toHaveBeenCalledWith(
      "/search?q=Black+Holes"
    );
  });

  it("navigates to search when a search query is submitted", () => {
    render(<NotFoundPage />);

    fireEvent.change(screen.getByRole("textbox", { name: "Search" }), {
      target: { value: "Gravitational Waves" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(mocks.navigate).toHaveBeenCalledWith(
      "/search?q=Gravitational+Waves"
    );
  });

  it("does not navigate when the search query is empty or whitespace", () => {
    render(<NotFoundPage />);

    const searchInput = screen.getByRole("textbox", {
      name: "Search",
    });

    fireEvent.change(searchInput, {
      target: { value: "   " },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(mocks.navigate).not.toHaveBeenCalled();
  });
});
