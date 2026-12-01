import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import { SearchPage } from "./SearchPage";
import type { PaperSummary } from "../../types/research";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  searchPapers: vi.fn(),
  addRecentSearch: vi.fn(),
  searchParams: new URLSearchParams(),
}));

vi.mock("../../lib/router", () => ({
  navigate: mocks.navigate,
  paperPath: (id: string) => `/papers/${id}`,
  routes: { search: "/search" },
  useLocation: () => ({ searchParams: mocks.searchParams }),
}));

vi.mock("../../services/search/searchService", () => ({
  searchPapers: mocks.searchPapers,
  searchSource: "sample",
}));

vi.mock("../../lib/recentSearches", () => ({
  addRecentSearch: mocks.addRecentSearch,
}));

vi.mock("../../data/topicAnswers", () => ({
  findTopicAnswer: vi.fn(() => undefined),
}));

vi.mock("../../components/SiteHeader/SiteHeader", () => ({
  SiteHeader: ({ search }: { search: React.ReactNode }) => (
    <header>{search}</header>
  ),
}));

vi.mock("../../components/SiteFooter/SiteFooter", () => ({
  SiteFooter: () => <footer>Site footer</footer>,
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
        aria-label="Search query"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
      />
      <button type="button" onClick={() => onSearch(value)}>
        Search
      </button>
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
      <button
        type="button"
        onClick={() => onTopicSelect({ query: "black holes" })}
      >
        Black Holes
      </button>
    </section>
  ),
}));

vi.mock("../../components/PaperResultCard/PaperResultCard", () => ({
  PaperResultCard: ({
    paper,
    detailsHref,
    onKeywordSelect,
  }: {
    paper: PaperSummary;
    detailsHref: string;
    onKeywordSelect: (keyword: string) => void;
  }) => (
    <article>
      <h2>{paper.title}</h2>
      <a href={detailsHref}>View paper</a>
      <button
        type="button"
        onClick={() => onKeywordSelect(paper.keywords[0])}
      >
        {paper.keywords[0]}
      </button>
    </article>
  ),
}));

vi.mock("../../components/Pagination/Pagination", () => ({
  Pagination: ({
    currentPage,
    pageCount,
    onPageChange,
  }: {
    currentPage: number;
    pageCount: number;
    onPageChange: (page: number) => void;
  }) => (
    <nav aria-label="Search result pages">
      <span>
        Page {currentPage} of {pageCount}
      </span>
      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= pageCount}
      >
        Next page
      </button>
    </nav>
  ),
}));

vi.mock("../../components/FormAlert/FormAlert", () => ({
  FormAlert: ({
    title,
    children,
  }: {
    title: string;
    children: React.ReactNode;
  }) => (
    <div role="alert">
      <h2>{title}</h2>
      {children}
    </div>
  ),
}));

vi.mock("../../components/Button/Button", () => ({
  Button: ({
    children,
    onClick,
  }: {
    children: React.ReactNode;
    onClick: () => void;
  }) => (
    <button type="button" onClick={onClick}>
      {children}
    </button>
  ),
}));

vi.mock("./ResultTabs", () => ({
  ResultTabs: ({
    active,
    onChange,
  }: {
    active: string;
    onChange: (tab: string) => void;
  }) => (
    <nav aria-label="Result tabs">
      {["all", "timeline", "data", "images"].map((tab) => (
        <button
          key={tab}
          type="button"
          aria-pressed={active === tab}
          onClick={() => onChange(tab)}
        >
          {tab}
        </button>
      ))}
    </nav>
  ),
  parseResultTab: (value: string | null) =>
    ["all", "timeline", "data", "images"].includes(value ?? "")
      ? value
      : "all",
}));

vi.mock("./ResultsTimeline", () => ({
  ResultsTimeline: ({ papers }: { papers: PaperSummary[] }) => (
    <div data-testid="results-timeline">
      Timeline: {papers.length} papers
    </div>
  ),
}));

vi.mock("./ResultsData", () => ({
  ResultsData: ({ papers }: { papers: PaperSummary[] }) => (
    <div data-testid="results-data">Data: {papers.length} papers</div>
  ),
}));

vi.mock("./ResultsImages", () => ({
  ResultsImages: ({
    query,
    onBackToAll,
  }: {
    query: string;
    onSearch: (query: string) => void;
    onBackToAll: () => void;
  }) => (
    <section>
      <p>Images for {query}</p>
      <button type="button" onClick={onBackToAll}>
        Back to all
      </button>
    </section>
  ),
}));

vi.mock("./TopicAnswer", () => ({
  TopicAnswer: () => <div>Topic answer</div>,
}));

vi.mock("./PaperThumbnail", () => ({
  PaperThumbnail: () => <div>Paper thumbnail</div>,
}));

const papers: PaperSummary[] = [
  {
    id: "paper-1",
    title: "Black Holes and Their Properties",
    authors: ["Jane Smith"],
    year: 2022,
    venue: "Astronomy Journal",
    topic: "Black Holes",
    paperType: "observational",
    keywords: ["event horizon", "gravity"],
    abstract: "A study about black holes and their properties.",
  },
  {
    id: "paper-2",
    title: "Theoretical Models of Black Holes",
    authors: ["John Smith"],
    year: 2021,
    venue: "Physics Journal",
    topic: "Black Holes",
    paperType: "theoretical",
    keywords: ["singularity", "gravity"],
    abstract: "A theoretical study about black holes.",
  },
];

function setSearchParams(value = "") {
  mocks.searchParams = new URLSearchParams(value);
}

describe("SearchPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setSearchParams();
    mocks.searchPapers.mockResolvedValue({
      papers,
      source: "sample",
    });
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the search introduction when there is no query", () => {
    render(<SearchPage />);

    expect(
      screen.getByRole("heading", {
        name: "What do you want to explore?",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "Search for any astronomy or physics topic, keyword, or paper title.",
      ),
    ).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Black Holes" })).toBeInTheDocument();
    expect(mocks.searchPapers).not.toHaveBeenCalled();
  });

  it("updates the document title when there is no query", () => {
    render(<SearchPage />);

    expect(document.title).toBe("Search | AstroThread");
  });

  it("updates the document title when searching", async () => {
    setSearchParams("q=black+holes");

    render(<SearchPage />);

    await waitFor(() => {
      expect(document.title).toBe("black holes | Search | AstroThread");
    });
  });

  it("starts a search using the query from the URL", async () => {
    setSearchParams("q=black+holes");

    render(<SearchPage />);

    await waitFor(() => {
      expect(mocks.searchPapers).toHaveBeenCalledWith(
        "black holes",
        expect.any(AbortSignal),
      );
    });
  });

  it("adds the query to recent searches", () => {
    setSearchParams("q=black+holes");

    render(<SearchPage />);

    expect(mocks.addRecentSearch).toHaveBeenCalledWith("black holes");
  });

  it("does not add an empty query to recent searches", () => {
    render(<SearchPage />);

    expect(mocks.addRecentSearch).not.toHaveBeenCalled();
  });

  it("shows the loading state while searching", () => {
    mocks.searchPapers.mockReturnValue(new Promise(() => {}));
    setSearchParams("q=black+holes");

    render(<SearchPage />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Searching for “black holes”…",
    );

    expect(screen.getByRole("status").parentElement).toHaveAttribute(
      "aria-busy",
      "true",
    );
  });

  it("renders the search results after a successful search", async () => {
    setSearchParams("q=black+holes");

    render(<SearchPage />);

    expect(
      await screen.findByRole("heading", {
        name: /2 papers for “black holes”/,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Black Holes and Their Properties"),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Theoretical Models of Black Holes"),
    ).toBeInTheDocument();
  });

  it("shows the sample results notice", async () => {
    setSearchParams("q=black+holes");

    render(<SearchPage />);

    expect(
      await screen.findByText(
        "Sample results. The search API isn’t connected yet.",
      ),
    ).toBeInTheDocument();
  });

  it("navigates to search when a popular topic is selected", () => {
    render(<SearchPage />);

    fireEvent.click(screen.getByRole("button", { name: "Black Holes" }));

    expect(mocks.navigate).toHaveBeenCalledWith(
      expect.stringContaining("/search?"),
    );

    expect(mocks.navigate.mock.calls[0][0]).toContain("q=black+holes");
  });

  it("runs a search using the entered query", () => {
    render(<SearchPage />);

    fireEvent.change(screen.getByRole("textbox", { name: "Search query" }), {
      target: { value: "  gravitational waves  " },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(mocks.navigate).toHaveBeenCalledWith(
      expect.stringContaining("q=gravitational"),
    );
  });

  it("navigates to the timeline tab", () => {
    setSearchParams("q=black+holes");

    render(<SearchPage />);

    fireEvent.click(screen.getByRole("button", { name: "timeline" }));

    expect(mocks.navigate).toHaveBeenCalledWith(
      expect.stringContaining("tab=timeline"),
    );
  });

  it("renders timeline results when the timeline tab is active", async () => {
    setSearchParams("q=black+holes&tab=timeline");

    render(<SearchPage />);

    expect(await screen.findByTestId("results-timeline")).toHaveTextContent(
      "Timeline: 2 papers",
    );

    expect(
      screen.getByRole("heading", {
        name: /2 papers for “black holes”, oldest first/,
      }),
    ).toBeInTheDocument();
  });

  it("renders data results when the data tab is active", async () => {
    setSearchParams("q=black+holes&tab=data");

    render(<SearchPage />);

    expect(await screen.findByTestId("results-data")).toHaveTextContent(
      "Data: 2 papers",
    );

    expect(
      screen.getByRole("heading", {
        name: /Data for 2 papers found for “black holes”/,
      }),
    ).toBeInTheDocument();
  });

  it("renders image results when the images tab is active", () => {
    setSearchParams("q=black+holes&tab=images");

    render(<SearchPage />);

    expect(screen.getByText("Images for black holes")).toBeInTheDocument();
  });

  it("returns to the all tab from image results", () => {
    setSearchParams("q=black+holes&tab=images");

    render(<SearchPage />);

    fireEvent.click(screen.getByRole("button", { name: "Back to all" }));

    expect(mocks.navigate).toHaveBeenCalledWith(
      expect.not.stringContaining("tab=images"),
    );
  });

  it("shows a message when no papers are found", async () => {
    mocks.searchPapers.mockResolvedValue({
      papers: [],
      source: "sample",
    });

    setSearchParams("q=unknown+topic");

    render(<SearchPage />);

    expect(
      await screen.findByRole("heading", {
        name: 'No results found for “unknown topic”',
      }),
    ).toBeInTheDocument();
  });

  it("shows an error message when the search service fails", async () => {
    mocks.searchPapers.mockRejectedValue(new Error("Network error"));
    setSearchParams("q=black+holes");

    render(<SearchPage />);

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent("Search isn’t available right now");

    expect(
      screen.getByText(
        "We couldn’t reach the search service. Check your connection and try again.",
      ),
    ).toBeInTheDocument();
  });

  it("retries the search when Try again is clicked", async () => {
    mocks.searchPapers
      .mockRejectedValueOnce(new Error("Network error"))
      .mockResolvedValueOnce({
        papers,
        source: "sample",
      });

    setSearchParams("q=black+holes");

    render(<SearchPage />);

    expect(await screen.findByRole("alert")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    await waitFor(() => {
      expect(mocks.searchPapers).toHaveBeenCalledTimes(2);
    });

    expect(
      await screen.findByText("Black Holes and Their Properties"),
    ).toBeInTheDocument();
  });

  it("navigates when a paper keyword is selected", async () => {
    setSearchParams("q=black+holes");

    render(<SearchPage />);

    await screen.findByText("Black Holes and Their Properties");

    fireEvent.click(screen.getAllByRole("button", { name: "event horizon" })[0]);

    expect(mocks.navigate).toHaveBeenCalledWith(
      expect.stringContaining("q=event+horizon"),
    );
  });

  it("renders the paper details link", async () => {
    setSearchParams("q=black+holes");

    render(<SearchPage />);

    await screen.findByText("Black Holes and Their Properties");

    const links = screen.getAllByRole("link", { name: "View paper" });

    expect(links[0]).toHaveAttribute("href", expect.stringContaining("/papers/paper-1"));
    expect(links[1]).toHaveAttribute("href", expect.stringContaining("/papers/paper-2"));
  });

  it("updates the URL when the paper type filter changes", async () => {
    setSearchParams("q=black+holes");

    render(<SearchPage />);

    await screen.findByText("Black Holes and Their Properties");

    fireEvent.change(screen.getByLabelText("Paper type"), {
      target: { value: "theoretical" },
    });

    expect(mocks.navigate).toHaveBeenCalledWith(
      expect.stringContaining("q=black"),
      { replace: true },
    );
  });

  it("updates the URL when the sort option changes", async () => {
    setSearchParams("q=black+holes");

    render(<SearchPage />);

    await screen.findByText("Black Holes and Their Properties");

    const sortSelect = screen.getByLabelText("Sort results");
    const nextOption = Array.from(
      (sortSelect as HTMLSelectElement).options,
    ).find((option) => option.value !== sortSelect.getAttribute("value"));

    if (!nextOption) {
      throw new Error("No alternative sort option found");
    }

    fireEvent.change(sortSelect, {
      target: { value: nextOption.value },
    });

    expect(mocks.navigate).toHaveBeenCalled();
  });
});