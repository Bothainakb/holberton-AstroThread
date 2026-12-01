
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

import { HomePage } from "./HomePage";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  add: vi.fn(),
  remove: vi.fn(),
  clear: vi.fn(),
  useRecentSearches: vi.fn(),
}));

vi.mock("../../lib/router", () => ({
  navigate: mocks.navigate,
  routes: {
    home: "/",
    search: "/search",
  },
}));

vi.mock("../../lib/recentSearches", () => ({
  useRecentSearches: mocks.useRecentSearches,
}));

vi.mock("../../components/SiteHeader/SiteHeader", () => ({
  SiteHeader: () => <header>Site Header</header>,
}));

vi.mock("../../components/SiteFooter/SiteFooter", () => ({
  SiteFooter: () => <footer>Site Footer</footer>,
}));

vi.mock("../../components/SearchBox/SearchBox", () => ({
  SearchBox: ({
    value,
    onValueChange,
    onSearch,
    placeholder,
  }: {
    value: string;
    onValueChange: (value: string) => void;
    onSearch: (value: string) => void;
    placeholder?: string;
  }) => (
    <div>
      <input
        aria-label="Search"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
      />
      <button onClick={() => onSearch(value)}>Search</button>
    </div>
  ),
}));

vi.mock("../../components/PopularTopics/PopularTopics", () => ({
  PopularTopics: ({
    onTopicSelect,
  }: {
    onTopicSelect: (topic: { query: string }) => void;
  }) => (
    <div>
      <button
        onClick={() =>
          onTopicSelect({
            query: "Black Holes",
          })
        }
      >
        Black Holes
      </button>
    </div>
  ),
}));

vi.mock("../../components/RecentSearches/RecentSearches", () => ({
  RecentSearches: ({
    searches,
    onSelect,
    onRemove,
    onClear,
  }: {
    searches: string[];
    onSelect: (query: string) => void;
    onRemove: (query: string) => void;
    onClear: () => void;
  }) => (
    <div>
      <h2>Recent Searches</h2>

      {searches.map((search) => (
        <div key={search}>
          <button onClick={() => onSelect(search)}>
            {search}
          </button>
          <button
            aria-label={`Remove ${search}`}
            onClick={() => onRemove(search)}
          >
            Remove
          </button>
        </div>
      ))}

      {searches.length > 0 && (
        <button onClick={onClear}>Clear all</button>
      )}
    </div>
  ),
}));

describe("HomePage", () => {
  let searches: string[];

  beforeEach(() => {
    vi.clearAllMocks();

    searches = [];

    mocks.add.mockImplementation((query: string) => {
      searches = [
        query,
        ...searches.filter(
          (item) => item.toLowerCase() !== query.toLowerCase()
        ),
      ].slice(0, 5);
    });

    mocks.remove.mockImplementation((query: string) => {
      searches = searches.filter(
        (item) => item.toLowerCase() !== query.toLowerCase()
      );
    });

    mocks.clear.mockImplementation(() => {
      searches = [];
    });

    mocks.useRecentSearches.mockImplementation(() => ({
      searches,
      add: mocks.add,
      remove: mocks.remove,
      clear: mocks.clear,
    }));
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders the AstroThread brand", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", { name: "AstroThread" })
    ).toBeInTheDocument();

    expect(screen.getByText("Research Explorer")).toBeInTheDocument();
  });

  it("renders the tagline", () => {
    render(<HomePage />);

    expect(
      screen.getByText("Explore Beyond Knowledge")
    ).toBeInTheDocument();
  });

  it("renders the search box with its placeholder", () => {
    render(<HomePage />);

    expect(
      screen.getByPlaceholderText("Search papers and topics")
    ).toBeInTheDocument();
  });

  it("navigates to search when a query is submitted", () => {
    render(<HomePage />);

    fireEvent.change(screen.getByRole("textbox", { name: "Search" }), {
      target: { value: "Black Holes" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(mocks.add).toHaveBeenCalledWith("Black Holes");

    expect(mocks.navigate).toHaveBeenCalledWith(
      "/search?q=Black+Holes"
    );
  });

  it("trims the search query before saving and navigating", () => {
    render(<HomePage />);

    fireEvent.change(screen.getByRole("textbox", { name: "Search" }), {
      target: { value: "  Black Holes  " },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(mocks.add).toHaveBeenCalledWith("Black Holes");

    expect(mocks.navigate).toHaveBeenCalledWith(
      "/search?q=Black+Holes"
    );
  });

  it("does not save an empty search query", () => {
    render(<HomePage />);

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(mocks.add).not.toHaveBeenCalled();
    expect(mocks.navigate).toHaveBeenCalledWith("/search");
  });

  it("does not save a whitespace-only search query", () => {
    render(<HomePage />);

    fireEvent.change(screen.getByRole("textbox", { name: "Search" }), {
      target: { value: "   " },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(mocks.add).not.toHaveBeenCalled();
    expect(mocks.navigate).toHaveBeenCalledWith("/search");
  });

  it("saves and navigates when a popular topic is selected", () => {
    render(<HomePage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Black Holes" })
    );

    expect(mocks.add).toHaveBeenCalledWith("Black Holes");

    expect(mocks.navigate).toHaveBeenCalledWith(
      "/search?q=Black+Holes"
    );
  });

  it("selects a recent search and navigates to its results", () => {
    searches = ["Gravitational Waves"];

    render(<HomePage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Gravitational Waves" })
    );

    expect(mocks.add).toHaveBeenCalledWith("Gravitational Waves");

    expect(mocks.navigate).toHaveBeenCalledWith(
      "/search?q=Gravitational+Waves"
    );
  });

  it("removes a recent search", () => {
    searches = ["Black Holes", "Exoplanets"];

    render(<HomePage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Remove Black Holes" })
    );

    expect(mocks.remove).toHaveBeenCalledWith("Black Holes");
  });

  it("clears all recent searches", () => {
    searches = ["Black Holes", "Exoplanets"];

    render(<HomePage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Clear all" })
    );

    expect(mocks.clear).toHaveBeenCalled();
  });
});
