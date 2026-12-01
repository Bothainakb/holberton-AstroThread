import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";

import { MyThreadPage } from "./MyThreadPage";

const mocks = vi.hoisted(() => ({
  getCurrentSession: vi.fn(),
  getMyThread: vi.fn(),
  getReadPaperIds: vi.fn(),
  isTopicSaved: vi.fn(),
  removeJourneyStep: vi.fn(),
  removeTopic: vi.fn(),
  sameText: vi.fn((a: string, b: string) => a.toLowerCase() === b.toLowerCase()),
  saveTopic: vi.fn(),
  setStepNote: vi.fn(),
}));

vi.mock("../../data/demoAuth", () => ({
  getCurrentSession: mocks.getCurrentSession,
}));

vi.mock("../../data/myThread", () => ({
  getMyThread: mocks.getMyThread,
  getReadPaperIds: mocks.getReadPaperIds,
  isTopicSaved: mocks.isTopicSaved,
  removeJourneyStep: mocks.removeJourneyStep,
  removeTopic: mocks.removeTopic,
  sameText: mocks.sameText,
  saveTopic: mocks.saveTopic,
  setStepNote: mocks.setStepNote,
}));

vi.mock("../../data/learningPaths", () => ({
  LEVEL_LABELS: {},
  PATHS_COME_FROM_SERVER: false,
  STEP_STATUS_LABELS: {},
  findPathPaper: vi.fn(),
  getLearningPath: vi.fn(),
  getLearningPaths: vi.fn(() => []),
  getPathProgress: vi.fn(),
  loadLearningPaths: vi.fn(),
}));

vi.mock("../../data/pathReads", () => ({
  setPathRead: vi.fn(),
  usePathReads: vi.fn(() => new Set()),
}));

vi.mock("../../services/topics/topicService", () => ({
  getPopularTopics: vi.fn(() => [
    "Black Holes",
    "Gravitational Waves",
    "Exoplanets",
  ]),
}));

vi.mock("../../lib/router", () => ({
  navigate: vi.fn(),
  paperPath: vi.fn((id: string) => `/papers/${id}`),
  routes: {
    home: "/",
    search: "/search",
    myThread: "/my-thread",
    signIn: "/sign-in",
    signUp: "/sign-up",
  },
}));

vi.mock("../../components/SiteHeader/SiteHeader", () => ({
  SiteHeader: () => <header>Site Header</header>,
}));

vi.mock("../../components/SiteFooter/SiteFooter", () => ({
  SiteFooter: () => <footer>Site Footer</footer>,
}));

vi.mock("../../components/SearchBox/SearchBox", () => ({
  SearchBox: () => <div>Search Box</div>,
}));

vi.mock("../../components/KnowledgeMap/KnowledgeMap", () => ({
  KnowledgeMap: () => <div>Knowledge Map</div>,
}));

vi.mock("../../components/EmptyState/EmptyState", () => ({
  EmptyState: ({
    title,
    description,
    actions,
    headingLevel = "h2",
  }: {
    title: string;
    description: ReactNode;
    actions?: ReactNode;
    headingLevel?: "h1" | "h2";
  }) => {
    const Heading = headingLevel;

    return (
      <div>
        <Heading>{title}</Heading>
        <p>{description}</p>
        {actions}
      </div>
    );
  },
}));

vi.mock("../../components/Button/Button", () => ({
  Button: ({
    children,
    onClick,
    ...props
  }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button onClick={onClick} {...props}>
      {children}
    </button>
  ),
}));

describe("MyThreadPage", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("renders login message when user is not logged in", () => {
    mocks.getCurrentSession.mockReturnValue(null);

    render(<MyThreadPage />);

    expect(
      screen.getByRole("heading", {
        name: "Log in to start your thread",
      }),
    ).toBeInTheDocument();
  });

  it("renders login link", () => {
    mocks.getCurrentSession.mockReturnValue(null);

    render(<MyThreadPage />);

    expect(
      screen.getByRole("link", {
        name: /log in/i,
      }),
    ).toHaveAttribute("href", "/sign-in?from=%2Fmy-thread");
  });

  it("renders create account link", () => {
    mocks.getCurrentSession.mockReturnValue(null);

    render(<MyThreadPage />);

    expect(
      screen.getByRole("link", {
        name: /create account/i,
      }),
    ).toHaveAttribute("href", "/sign-up?from=%2Fmy-thread");
  });

  it("updates the document title", () => {
    mocks.getCurrentSession.mockReturnValue(null);

    render(<MyThreadPage />);

    expect(document.title).toBe("My Thread | AstroThread");
  });

  it("renders site header and footer", () => {
    mocks.getCurrentSession.mockReturnValue(null);

    render(<MyThreadPage />);

    expect(screen.getByText("Site Header")).toBeInTheDocument();
    expect(screen.getByText("Site Footer")).toBeInTheDocument();
  });

  it("renders the first topic selection when the user has no saved topics", () => {
    mocks.getCurrentSession.mockReturnValue({
      email: "user@example.com",
    });

    mocks.getMyThread.mockReturnValue({
      topics: [],
      journey: [],
    });

    mocks.getReadPaperIds.mockReturnValue(new Set());

    render(<MyThreadPage />);

    expect(
      screen.getByRole("heading", {
        name: /choose your first topic/i,
      }),
    ).toBeInTheDocument();
  });

  it("renders the three view buttons for a logged-in user", () => {
    mocks.getCurrentSession.mockReturnValue({
      email: "user@example.com",
    });

    mocks.getMyThread.mockReturnValue({
      topics: [],
      journey: [],
    });

    mocks.getReadPaperIds.mockReturnValue(new Set());

    render(<MyThreadPage />);

    expect(
      screen.getByRole("button", { name: /overview/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /journey/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /map/i }),
    ).toBeInTheDocument();
  });

  it("renders a saved topic for a logged-in user", () => {
    mocks.getCurrentSession.mockReturnValue({
      email: "user@example.com",
    });

    mocks.getMyThread.mockReturnValue({
      topics: [
        {
          topic: "Black Holes",
          savedAt: "2026-12-01T00:00:00.000Z",
        },
      ],
      journey: [],
    });

    mocks.getReadPaperIds.mockReturnValue(new Set());
    mocks.isTopicSaved.mockReturnValue(true);

    render(<MyThreadPage />);

    const savedTopicsSection = screen
      .getByRole("heading", { name: "Saved topics" })
      .closest("section");

    expect(savedTopicsSection).not.toBeNull();

    expect(
      within(savedTopicsSection!).getByRole("heading", {
        name: "Black Holes",
      }),
    ).toBeInTheDocument();
  });

  it("removes a saved topic when Remove is clicked", () => {
    mocks.getCurrentSession.mockReturnValue({
      email: "user@example.com",
    });

    mocks.getMyThread.mockReturnValue({
      topics: [
        {
          topic: "Black Holes",
          savedAt: "2026-12-01T00:00:00.000Z",
        },
      ],
      journey: [],
    });

    mocks.getReadPaperIds.mockReturnValue(new Set());
    mocks.isTopicSaved.mockReturnValue(true);

    mocks.removeTopic.mockReturnValue({
      topics: [],
      journey: [],
    });

    render(<MyThreadPage />);

    const savedTopicsSection = screen
      .getByRole("heading", { name: "Saved topics" })
      .closest("section");

    expect(savedTopicsSection).not.toBeNull();

    expect(
      within(savedTopicsSection!).getByRole("heading", {
        name: "Black Holes",
      }),
    ).toBeInTheDocument();

    fireEvent.click(
      within(savedTopicsSection!).getByRole("button", {
        name: /remove/i,
      }),
    );

    expect(mocks.removeTopic).toHaveBeenCalledWith(
      "user@example.com",
      "Black Holes",
    );

    expect(
      screen.queryByRole("heading", { name: "Black Holes" }),
    ).not.toBeInTheDocument();
  });
});
