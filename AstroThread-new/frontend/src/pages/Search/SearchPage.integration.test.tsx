import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { SearchPage } from "./SearchPage";
import type { PaperSummary } from "../../types/research";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  searchPapers: vi.fn(),
  addRecentSearch: vi.fn(),
  searchParams: new URLSearchParams("q=exoplanets"),
}));

vi.mock("../../lib/router", () => ({
  navigate: mocks.navigate,
  paperPath: (id: string) => `/papers/${id}`,
  routes: { search: "/search" },
  useLocation: () => ({ searchParams: mocks.searchParams }),
}));

vi.mock("../../services/search/searchService", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../services/search/searchService")>();

  return {
    ...actual,
    searchPapers: mocks.searchPapers,
    searchSource: "sample",
  };
});

vi.mock("../../lib/recentSearches", () => ({
  addRecentSearch: mocks.addRecentSearch,
}));

const papers: PaperSummary[] = [
  {
    id: "paper-1",
    title: "Discovering New Exoplanets",
    authors: ["Jane Smith"],
    year: 2024,
    venue: "Astronomy Journal",
    topic: "Exoplanets",
    paperType: "observational",
    keywords: ["planet detection", "habitable zone"],
    abstract: "A study about discovering planets outside our solar system.",
  },
];

describe("SearchPage integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.searchParams = new URLSearchParams("q=exoplanets");
    mocks.searchPapers.mockResolvedValue({
      papers,
      source: "sample",
    });
  });

  afterEach(() => {
    cleanup();
  });

  it("searches for a topic and renders a real paper result card", async () => {
    render(<SearchPage />);

    expect(
      await screen.findByRole("link", {
        name: "Discovering New Exoplanets",
      }),
    ).toBeInTheDocument();

    expect(mocks.searchPapers).toHaveBeenCalledWith(
      "exoplanets",
      expect.any(AbortSignal),
    );

    expect(
      screen.getByText(
        "A study about discovering planets outside our solar system.",
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Search for planet detection",
      }),
    ).toBeInTheDocument();
  });

  it("navigates to a new search when a paper keyword is clicked", async () => {
    render(<SearchPage />);

    await screen.findByRole("link", {
      name: "Discovering New Exoplanets",
    });

    screen.getByRole("button", {
      name: "Search for planet detection",
    }).click();

    expect(mocks.navigate).toHaveBeenCalledWith(
      expect.stringContaining("q=planet"),
    );
  });

  it("opens the paper details when its title is clicked", async () => {
    render(<SearchPage />);

    const paperLink = await screen.findByRole("link", {
      name: "Discovering New Exoplanets",
    });

    expect(paperLink).toHaveAttribute(
      "href",
      "/papers/paper-1?from=%2Fsearch%3Fq%3Dexoplanets",
    );
  });
});
