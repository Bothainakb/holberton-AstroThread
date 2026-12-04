import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import { PaperDetailsPage } from "./PaperDetailsPage";
import type { PaperDetails, PaperSummary } from "../../types/research";

const mocks = vi.hoisted(() => ({
  getPaper: vi.fn(),
  getRelatedPapers: vi.fn(),
  findLivePaperId: vi.fn(),
  navigate: vi.fn(),
  useLocation: vi.fn(),
  getCurrentSession: vi.fn(),
}));

vi.mock("../../services/research/researchService", () => ({
  getPaper: mocks.getPaper,
  getRelatedPapers: mocks.getRelatedPapers,
  findLivePaperId: mocks.findLivePaperId,
}));

vi.mock("../../lib/router", () => ({
  navigate: mocks.navigate,
  paperPath: (id: string) => `/papers/${id}`,
  routes: {
    home: "/",
    search: "/search",
    signIn: "/sign-in",
    signUp: "/sign-up",
  },
  useLocation: mocks.useLocation,
}));

vi.mock("../../data/demoAuth", () => ({
  getCurrentSession: mocks.getCurrentSession,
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

vi.mock("../../components/ResearchAssistant/ResearchAssistant", () => ({
  ResearchAssistant: () => <div>Research Assistant</div>,
}));

const mockPaper: PaperDetails = {
  id: "paper-1",
  title: "Understanding Black Holes",
  authors: ["Alaa Ali", "Sara Ahmed"],
  year: 2024,
  venue: "Science Journal",
  paperType: "observational",
  abstract: "This paper explores black holes.",
  mainFinding: "Black holes affect surrounding space.",
  method: "Observational analysis",
  whyItMatters: "It improves our understanding of the universe.",
  topic: "Black Holes",
  keywords: ["Black Holes", "Gravity"],
};

const mockRelatedPaper: PaperSummary = {
  id: "paper-2",
  title: "Exploring Gravitational Waves",
  authors: ["Mona Ali"],
  year: 2023,
  venue: "Physics Journal",
  paperType: "theoretical",
  topic: "Gravitational Waves",
  keywords: ["Gravity", "Space"],
  abstract: "A study of gravitational waves.",
};

function renderPage() {
  return render(<PaperDetailsPage paperId="paper-1" />);
}

describe("PaperDetailsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.useLocation.mockReturnValue({
      pathname: "/papers/paper-1",
      searchParams: new URLSearchParams(),
    });

    mocks.getCurrentSession.mockReturnValue(null);
    mocks.findLivePaperId.mockResolvedValue(null);
    mocks.getPaper.mockResolvedValue(mockPaper);
    mocks.getRelatedPapers.mockResolvedValue([mockRelatedPaper]);

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });

    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: vi.fn(),
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders the loading state", () => {
    mocks.getPaper.mockReturnValue(new Promise(() => {}));

    renderPage();

    expect(screen.getByRole("status")).toHaveTextContent("Loading paper");
  });

  it("loads the paper details", async () => {
    renderPage();

    expect(
      await screen.findByRole("heading", {
        name: "Understanding Black Holes",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText("This paper explores black holes.")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Black holes affect surrounding space.")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Observational analysis")
    ).toBeInTheDocument();

    expect(
      screen.getByText("It improves our understanding of the universe.")
    ).toBeInTheDocument();
  });

  it("calls getPaper with the paper ID", async () => {
    renderPage();

    await screen.findByRole("heading", {
      name: "Understanding Black Holes",
    });

    expect(mocks.getPaper).toHaveBeenCalledWith(
      "paper-1",
      expect.any(AbortSignal)
    );
  });

  it("updates the document title", async () => {
    renderPage();

    await screen.findByRole("heading", {
      name: "Understanding Black Holes",
    });

    expect(document.title).toBe(
      "Understanding Black Holes | AstroThread"
    );
  });

  it("renders related papers", async () => {
    renderPage();

    expect(
      await screen.findByText("Exploring Gravitational Waves")
    ).toBeInTheDocument();
  });

  it("shows an empty state when the paper is not found", async () => {
    mocks.getPaper.mockResolvedValue(null);

    renderPage();

    expect(
      await screen.findByRole("heading", {
        name: "We couldn’t find this paper",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: "Go to search" })
    ).toHaveAttribute("href", "/search");
  });

  it("shows an error state when loading fails", async () => {
    mocks.getPaper.mockRejectedValue(new Error("Network error"));

    renderPage();

    expect(
      await screen.findByRole("heading", {
        name: "This paper couldn’t be loaded",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText("Check your connection and try again.")
    ).toBeInTheDocument();
  });

  it("retries loading the paper", async () => {
    mocks.getPaper
      .mockRejectedValueOnce(new Error("Network error"))
      .mockResolvedValueOnce(mockPaper);

    renderPage();

    fireEvent.click(
      await screen.findByRole("button", { name: "Try again" })
    );

    expect(
      await screen.findByRole("heading", {
        name: "Understanding Black Holes",
      })
    ).toBeInTheDocument();

    expect(mocks.getPaper).toHaveBeenCalledTimes(2);
  });

  it("copies the paper citation", async () => {
    renderPage();

    await screen.findByRole("heading", {
      name: "Understanding Black Holes",
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Copy citation" })
    );

    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
        expect.stringContaining("Understanding Black Holes")
      );
    });

    expect(
      await screen.findByText("Citation copied.")
    ).toBeInTheDocument();
  });

  it("shows the citation when copying fails", async () => {
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(
      new Error("Clipboard unavailable")
    );

    renderPage();

    await screen.findByRole("heading", {
      name: "Understanding Black Holes",
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Copy citation" })
    );

    expect(
      await screen.findByText(
        "Couldn’t copy automatically. Select the citation below."
      )
    ).toBeInTheDocument();
  });

  it("renders a link to search for the paper topic", async () => {
    renderPage();

    const topicLink = await screen.findByRole("link", {
      name: "Black Holes",
    });

    expect(topicLink).toHaveAttribute(
      "href",
      "/search?q=Black+Holes"
    );
  });

  it("renders search links for paper keywords", async () => {
    renderPage();

    expect(
      await screen.findByRole("link", {
        name: "Search for Black Holes",
      })
    ).toHaveAttribute("href", "/search?q=Black+Holes");

    expect(
      screen.getByRole("link", {
        name: "Search for Gravity",
      })
    ).toHaveAttribute("href", "/search?q=Gravity");
  });

  it("renders the research assistant", async () => {
    renderPage();

    await screen.findByRole("heading", {
      name: "Understanding Black Holes",
    });

    expect(
      screen.getByText("Research Assistant")
    ).toBeInTheDocument();
  });

  it("links to the free PDF for open-access papers", async () => {
    mocks.getPaper.mockResolvedValue({
      ...mockPaper,
      url: "https://doi.org/10.1000/black-holes",
      pdfUrl: "https://arxiv.org/pdf/1602.03837",
      isOpenAccess: true,
    });

    renderPage();

    const link = await screen.findByRole("link", { name: "Read free PDF" });
    expect(link).toHaveAttribute("href", "https://arxiv.org/pdf/1602.03837");
    expect(link).toHaveAttribute("target", "_blank");
    expect(screen.getByText("Open access")).toBeInTheDocument();
  });

  it("links to the publisher when there is no free PDF", async () => {
    mocks.getPaper.mockResolvedValue({
      ...mockPaper,
      url: "https://doi.org/10.1000/black-holes",
    });

    renderPage();

    expect(
      await screen.findByRole("link", { name: "Read on publisher site" })
    ).toHaveAttribute("href", "https://doi.org/10.1000/black-holes");
    expect(screen.queryByText("Open access")).not.toBeInTheDocument();
  });

  it("explains when the abstract is missing", async () => {
    mocks.getPaper.mockResolvedValue({ ...mockPaper, abstract: "" });

    renderPage();

    expect(
      await screen.findByText(
        "The publisher doesn’t share this paper’s abstract. Open the full paper to read it."
      )
    ).toBeInTheDocument();
  });
});
